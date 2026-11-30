interface AimAssistConfig {
    adsStrength: number;
    adsAngle: number;
    adsMaxDegreesPerSecond: number;
}

println("SCRIPT LOADED");

function println(...args: any[]) {
    console.log(...args);
}

const cm = new CModule(`
#include <stdbool.h>

bool can_use_aim_assist(void* this, bool val, void* other) {
    return true;
}

bool cannot_use_aim_assist(void* this, bool val, void* other) {
    return false;
}
`);

let Assembly: Il2Cpp.Image;
let PlayerScript: Il2Cpp.Class;
let MobileAimAssistSettings: Il2Cpp.Class;

let MobileAutoShootSettings: Il2Cpp.Class;

export function setupAimbot() {
    Assembly = Il2Cpp.domain.assembly("Assembly-CSharp").image;
    PlayerScript = Assembly.class("PlayerScript");
    MobileAimAssistSettings = Assembly.classes.find(
        (c) => c.name == "MobileAimAssistSettings",
    )!;

    MobileAutoShootSettings = Assembly.classes.find(
        (c) => c.name == "MobileAutoShootSettings",
    )!;

    println("AIMBOT LOADED");
}

export function disableAimAssist() {
    Il2Cpp.gc.collect(2);
    try {
        Interceptor.revert(PlayerScript.method("CFIPFNPGHNC").virtualAddress);
    } catch (error) {}
    Interceptor.replace(
        PlayerScript.method("CFIPFNPGHNC").virtualAddress,
        cm.cannot_use_aim_assist,
    );
}

export function enableAimAssist() {
    try {
        Interceptor.revert(PlayerScript.method("CFIPFNPGHNC").virtualAddress);
    } catch (error) {}

    const mobileAimAssistSettings = Il2Cpp.gc.choose(
        MobileAimAssistSettings,
    )[0];
    const mobileAutoShootSettings = Il2Cpp.gc.choose(
        MobileAutoShootSettings,
    )[0];
    try {
        const rawData = File.readAllText("aimbot_settings.json");
        const config: AimAssistConfig = JSON.parse(rawData);

        // 3. Assign values
        if (config.adsStrength !== undefined) {
            mobileAimAssistSettings.field("adsStrength").value =
                config.adsStrength;
        }
        if (config.adsAngle !== undefined) {
            mobileAimAssistSettings.field("adsAngle").value = config.adsAngle;
        }
        if (config.adsMaxDegreesPerSecond !== undefined) {
            mobileAimAssistSettings.field("adsMaxDegreesPerSecond").value =
                config.adsMaxDegreesPerSecond;
        }
    } catch (err) {}
    // mobileAimAssistSettings.field("adsStrength").value = 5000000000;
    // mobileAimAssistSettings.field("adsAngle").value = 20;
    // mobileAimAssistSettings.field("adsMaxDegreesPerSecond").value = 5000000000;
    mobileAimAssistSettings.field("limitToMobileOrController").value = false;
    mobileAimAssistSettings.field("innerDeadZoneAngle").value = 0.0;
    mobileAimAssistSettings.field("hipMaxDegreesPerSecond").value = 0;
    mobileAutoShootSettings.field("includeMultiplayerPlayers").value = false;
    mobileAutoShootSettings.field("includeOfflineEnemies").value = false;

    Interceptor.replace(
        PlayerScript.method("CFIPFNPGHNC").virtualAddress,
        cm.can_use_aim_assist,
    );
}

function dumpAimAssist() {
    const instance = Il2Cpp.gc.choose(MobileAimAssistSettings)[0];
    if (!instance) {
        console.log("Instance not found in GC yet");
        return;
    }

    console.log("MobileAimAssistSettings dump");
    MobileAimAssistSettings.fields.forEach((field) => {
        try {
            const val = instance.field(field.name).value;
            console.log(`  ${field.name}: ${val}`);
        } catch (e) {
            console.log(`  ${field.name}: <failed to read>`);
        }
    });
}
