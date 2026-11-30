import "frida-il2cpp-bridge";
// clan tag color : <color=#FFC300>
// [BOSS] color : <color=#FFAA00>

const targetName = "PC-PCroar";
const newName = Il2Cpp.string("PC-BossRaging");
const desiredRank = 240; // Max 255

Il2Cpp.perform(() => {
        const Assembly = Il2Cpp.domain.assembly("Assembly-CSharp").image;
        const PlayerScript = Assembly.class("PlayerScript");

        const targetPlayer = Il2Cpp.gc.choose(PlayerScript).find((ps) => {
                const currentName = ps.field<Il2Cpp.String>("username").value;
                console.log(currentName);
                return (
                        currentName != null &&
                        currentName.content === targetName
                );
        });

        if (!targetPlayer) {
                console.log("Target player not found in memory");
                return;
        }
        console.log("Found target:", targetPlayer);

        // 1. The clean way: Call the property setter directly.
        // This updates the internal string AND calls the UI refresh function.
        try {
                targetPlayer.field<Il2Cpp.String>("username").value = newName;
                targetPlayer.method("set_OFJEHOOODDL").invoke(newName);
                console.log("Name changed via property setter!");
        } catch (e) {
                console.log(
                        "Setter failed, falling back to manual update...",
                        e,
                );

                // 2. The fallback way: Set the internal field and trigger the UI method manually.
                targetPlayer.field("MAMJFCJBJNH").value = newName;
                targetPlayer.method("AIEOMONCDPG").invoke(newName);
        }

        // 1. Overwrite the raw local field
        targetPlayer.field("mpRank").value = desiredRank;
        console.log("Raw mpRank overwritten.");

        // 2. Fetch the SyncVar object and force TypeScript to treat it as an Il2Cpp.Object
        const syncRankField = targetPlayer.field("syncRank");
        const syncRankObj = syncRankField.value as Il2Cpp.Object;

        if (syncRankObj != null && !syncRankObj.isNull()) {
                try {
                        // Now TS knows it's an object and has .method()
                        syncRankObj.method("set_Value").invoke(desiredRank);
                        console.log("syncRank SyncVar overwritten.");
                } catch (e) {
                        console.log(
                                "Could not invoke set_Value on syncRank",
                                e,
                        );
                }
        }
});
