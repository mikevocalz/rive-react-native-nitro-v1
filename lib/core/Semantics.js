export var Semantics;
(function (Semantics) {
    /**
     * Accessibility semantics are disabled. No accessibility elements are
     * created, regardless of screen-reader state.
     */
    Semantics[Semantics["Off"] = 0] = "Off";
    /**
     * Accessibility semantics are always active. Elements are created and kept
     * up-to-date on every frame.
     */
    Semantics[Semantics["On"] = 1] = "On";
    /**
     * Accessibility semantics activate and deactivate automatically based on
     * whether a screen reader (e.g. VoiceOver) is currently running.
     */
    Semantics[Semantics["Automatic"] = 2] = "Automatic";
})(Semantics || (Semantics = {}));
