import { resolveMx } from "dns/promises";
import "frida-il2cpp-bridge";

let Assembly: Il2Cpp.Image;
let NameTagScript: Il2Cpp.Class;

let PlayerScript: Il2Cpp.Class;
// const me = Il2Cpp.gc.choose(PlayerScript).find((p) => {
//     return p.method<boolean>("DebugIsLocalPlayer").invoke();
// })!;

const cm = new CModule(`
#include <stdbool.h>

void hide_all(void* this, void* other) {
}

`);

export function setupEsp() {
    Assembly = Il2Cpp.domain.assembly("Assembly-CSharp").image;
    NameTagScript = Assembly.class("NameTagScript");
    PlayerScript = Assembly.class("PlayerScript");
}

let enabled = false;
export function espPlayerJoined() {
    if (enabled) {
        Il2Cpp.gc.collect(2);
        Il2Cpp.gc.choose(NameTagScript).forEach((nt) => {
            nt.method("set_nameAndHealthShown").invoke(true);
            nt.method("set_triangleShown").invoke(true);
        });
    }
}

export function disableEsp() {
    enabled = false;
    try {
        Interceptor.revert(NameTagScript.method("HideAll").virtualAddress);
    } catch (e) {}
}

export function enableEsp() {
    enabled = true;
    try {
        Interceptor.revert(NameTagScript.method("HideAll").virtualAddress);
    } catch (e) {}
    Interceptor.replace(
        NameTagScript.method("HideAll").virtualAddress,
        cm.hide_all,
    );
    espPlayerJoined();
}
