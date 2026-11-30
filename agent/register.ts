import "frida-il2cpp-bridge";

export function showUsernameRegistration(): void {
    Il2Cpp.perform(() => {
        const Assembly = Il2Cpp.domain.assembly("Assembly-CSharp").image;
        const AccountUI = Assembly.class("AccountUI");

        let ui = AccountUI.field<Il2Cpp.Object>("singleton").value;

        if (!ui || ui.handle.isNull()) {
            ui = Il2Cpp.gc.choose(AccountUI)[0];
        }

        if (!ui || ui.handle.isNull()) {
            console.log("[register] AccountUI is not loaded yet");
            return;
        }

        ui.method<void>("ShowSignUpPage").invoke();
        console.log("[register] Username/password registration page opened");
    });
}

export function preferUsernameRegistration(): void {
    Il2Cpp.perform(() => {
        const Assembly = Il2Cpp.domain.assembly("Assembly-CSharp").image;

        const SSOLoginManager = Assembly.class("SSOLoginManager");

        SSOLoginManager.method<boolean>(
            "ShouldShowGoogleButton",
        ).implementation = function (): boolean {
            return false;
        };

        const AccountUI = Assembly.class("AccountUI");
        let ui = AccountUI.field<Il2Cpp.Object>("singleton").value;

        if (!ui || ui.handle.isNull()) {
            ui = Il2Cpp.gc.choose(AccountUI)[0];
        }

        if (ui && !ui.handle.isNull()) {
            ui.method<void>("ShowSignUpPage").invoke();
        }

        console.log(
            "[register] Google visibility disabled; signup page opened",
        );
    });
}
