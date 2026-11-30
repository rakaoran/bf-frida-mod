import "frida-il2cpp-bridge";

interface CapturedRequest {
    url: string;
    body: string;
    headers: Record<string, string>;
}

const DAILY_CLAW_PATH = "dailyclaw_";
let installationStarted = false;

function isDailyClawUrl(url: string): boolean {
    return url.includes(DAILY_CLAW_PATH);
}

function managedString(value: Il2Cpp.String | null): string {
    return value === null || value.isNull()
        ? "<null>"
        : (value.content ?? "");
}

function byteArrayToString(value: Il2Cpp.Array<number>): string {
    let result = "";

    for (let index = 0; index < value.length; index++) {
        result += String.fromCharCode(value.get(index));
    }

    return result;
}

/**
 * Hooks UnityWebRequest and prints Daily Claw requests and responses.
 * Call this once from the agent entry point. It waits for IL2CPP itself.
 */
export function hookDailyClawRequests(): void {
    if (installationStarted) {
        console.log("[claw] Hooks were already requested");
        return;
    }

    installationStarted = true;

    void Il2Cpp.perform(() => {
        const webImage = Il2Cpp.domain.assembly(
            "UnityEngine.UnityWebRequestModule",
        ).image;

        const UnityWebRequest = webImage.class(
            "UnityEngine.Networking.UnityWebRequest",
        );
        const DownloadHandler = webImage.class(
            "UnityEngine.Networking.DownloadHandler",
        );

        const captures = new Map<string, CapturedRequest>();
        const requestsByDownloadHandler = new Map<string, Il2Cpp.Object>();

        const captureFor = (request: Il2Cpp.Object): CapturedRequest => {
            const key = request.handle.toString();
            let capture = captures.get(key);

            if (capture === undefined) {
                capture = { url: "", body: "", headers: {} };
                captures.set(key, capture);
            }

            return capture;
        };

        const post = UnityWebRequest.method<Il2Cpp.Object>("Post").overload(
            "System.String",
            "UnityEngine.WWWForm",
        );

        post.implementation = function (...parameters) {
            const uri = parameters[0] as Il2Cpp.String;
            const form = parameters[1] as Il2Cpp.Object;
            const url = uri.content ?? "";

            const formData = form
                .method<Il2Cpp.Array<number>>("get_data")
                .invoke();
            const body = byteArrayToString(formData);

            const request = post.invoke(uri, form);

            if (isDailyClawUrl(url)) {
                const capture = captureFor(request);
                capture.url = url;
                capture.body = body;
            }

            return request;
        };

        const setHeader = UnityWebRequest.method<number>(
            "InternalSetRequestHeader",
        ).overload("System.String", "System.String");

        setHeader.implementation = function (...parameters) {
            const request = this as Il2Cpp.Object;
            const name = parameters[0] as Il2Cpp.String;
            const value = parameters[1] as Il2Cpp.String;
            const url = managedString(
                request.method<Il2Cpp.String>("get_url").invoke(),
            );

            if (isDailyClawUrl(url)) {
                const capture = captureFor(request);
                capture.url = url;
                capture.headers[name.content ?? ""] = value.content ?? "";
            }

            return request
                .method<number>("InternalSetRequestHeader")
                .invoke(name, value);
        };

        const send = UnityWebRequest.method<Il2Cpp.Object>(
            "SendWebRequest",
        ).overload();

        send.implementation = function (..._parameters) {
            const request = this as Il2Cpp.Object;
            const url = managedString(
                request.method<Il2Cpp.String>("get_url").invoke(),
            );

            if (isDailyClawUrl(url)) {
                const capture = captureFor(request);
                capture.url = url;

                const downloadHandler = request
                    .method<Il2Cpp.Object>("get_downloadHandler")
                    .invoke();

                if (!downloadHandler.isNull()) {
                    requestsByDownloadHandler.set(
                        downloadHandler.handle.toString(),
                        request,
                    );
                }

                console.log("\n========== DAILY CLAW REQUEST ==========");
                console.log(`POST ${capture.url}`);

                for (const [name, value] of Object.entries(capture.headers)) {
                    console.log(`${name}: ${value}`);
                }

                console.log("");
                console.log(capture.body);
                console.log("========================================\n");
            }

            return request
                .method<Il2Cpp.Object>("SendWebRequest")
                .invoke();
        };

        const getText = DownloadHandler.method<Il2Cpp.String>("get_text");

        getText.implementation = function (..._parameters) {
            const downloadHandler = this as Il2Cpp.Object;

            // Invoke the real getter first. Daily Claw reads this property when
            // its completed request is resumed and it is safe to inspect.
            const responseText = downloadHandler
                .method<Il2Cpp.String>("get_text")
                .invoke();
            const handlerKey = downloadHandler.handle.toString();
            const request = requestsByDownloadHandler.get(handlerKey);

            if (request !== undefined) {
                try {
                    const url = managedString(
                        request.method<Il2Cpp.String>("get_url").invoke(),
                    );
                    const responseCode = request
                        .method<number>("get_responseCode")
                        .invoke();
                    const result = request
                        .method<number>("get_result")
                        .invoke();
                    const error = managedString(
                        request.method<Il2Cpp.String>("get_error").invoke(),
                    );

                    console.log("\n========== DAILY CLAW RESPONSE =========");
                    console.log(`URL: ${url}`);
                    console.log(`HTTP status: ${responseCode}`);
                    console.log(`Unity result: ${result}`);
                    console.log(`Error: ${error}`);

                    for (const headerName of [
                        "Content-Type",
                        "Content-Length",
                        "Date",
                        "Server",
                        "Location",
                        "Set-Cookie",
                    ]) {
                        const header = request
                            .method<Il2Cpp.String>("GetResponseHeader")
                            .invoke(Il2Cpp.string(headerName));

                        if (!header.isNull()) {
                            console.log(
                                `${headerName}: ${managedString(header)}`,
                            );
                        }
                    }

                    console.log("");
                    console.log(managedString(responseText));
                    console.log("========================================\n");
                } catch (error) {
                    console.error("[claw] Failed to inspect response:", error);
                } finally {
                    requestsByDownloadHandler.delete(handlerKey);
                    captures.delete(request.handle.toString());
                }
            }

            return responseText;
        };

        console.log("[claw] Daily Claw request/response hooks installed");
    }).catch((error) => {
        installationStarted = false;
        console.error("[claw] Failed to install hooks:", error);
    });
}
