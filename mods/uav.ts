import "frida-il2cpp-bridge";

let Assembly: Il2Cpp.Image;
let MinimapItem: Il2Cpp.Class;

let PlayerScript: Il2Cpp.Class;
// const me = Il2Cpp.gc.choose(PlayerScript).find((p) => {
//     return p.method<boolean>("DebugIsLocalPlayer").invoke();
// })!;
const cm = new CModule(`
#include <stdbool.h>

bool should_show_minimap_item(void* this, void* other) {
    return true;
}

`);

let enabled = false;
export function setupUAV() {
        Assembly = Il2Cpp.domain.assembly("Assembly-CSharp").image;
        MinimapItem = Assembly.class("MinimapItem");
        PlayerScript = Assembly.class("PlayerScript");
}

export function UAVPlayerJoined() {
        if (enabled) {
                Il2Cpp.gc.collect(2);
                Il2Cpp.gc.choose(MinimapItem).forEach((item) => {
                        item.method("SetAsTriangle").invoke(1);
                });
        }
}

export function disableUAV() {
        try {
                Interceptor.revert(
                        PlayerScript.method("ShouldShowMinimapItem")
                                .virtualAddress,
                );
        } catch (e) {}
        Il2Cpp.gc.collect(2);
        Il2Cpp.gc.choose(MinimapItem).forEach((item) => {
                try {
                        item.method("SetAsTriangle").invoke(false);
                } catch (e) {}
        });
        enabled = false;
}

export function enableUAV() {
        try {
                Interceptor.revert(
                        PlayerScript.method("ShouldShowMinimapItem")
                                .virtualAddress,
                );
        } catch (e) {}
        Interceptor.replace(
                PlayerScript.method("ShouldShowMinimapItem").virtualAddress,
                cm.should_show_minimap_item,
        );
        enabled = true;
        UAVPlayerJoined();
}
