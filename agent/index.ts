import "frida-il2cpp-bridge";
import { disableAimAssist, enableAimAssist, setupAimbot } from "./aimbot.js";
import { disableEsp, enableEsp, espPlayerJoined, setupEsp } from "./esp.js";
import { disableUAV, enableUAV, setupUAV, UAVPlayerJoined } from "./uav.js";

Il2Cpp.perform(() => {
        const Assembly = Il2Cpp.domain.assembly("Assembly-CSharp").image;
        const PlayerScript = Assembly.class("PlayerScript");

        setupAimbot();
        setupEsp();
        setupUAV();

        PlayerScript.method("SendChatMessage").implementation = function (
                message,
                color,
        ) {
                const command = (message as Il2Cpp.String).content;
                switch (command) {
                        case "aimbot enable":
                                enableAimAssist();
                                break;

                        case "aimbot disable":
                                disableAimAssist();
                                break;

                        case "esp enable":
                                enableEsp();
                                break;

                        case "esp disable":
                                disableEsp();
                                break;
                        case "uav enable":
                                enableUAV();
                                break;

                        case "uav disable":
                                disableUAV();
                                break;
                        default:
                                this.method("SendChatMessage").invoke(
                                        message,
                                        color,
                                );
                                break;
                }
        };
        console.log("everything setup ");
        Interceptor.attach(PlayerScript.method("Start").virtualAddress, {
                onLeave: () => {
                        UAVPlayerJoined();
                        espPlayerJoined();
                },
        });
});
