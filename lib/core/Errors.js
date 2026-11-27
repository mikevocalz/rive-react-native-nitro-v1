export var RiveErrorType;
(function (RiveErrorType) {
    RiveErrorType[RiveErrorType["Unknown"] = 0] = "Unknown";
    RiveErrorType[RiveErrorType["FileNotFound"] = 1] = "FileNotFound";
    RiveErrorType[RiveErrorType["MalformedFile"] = 2] = "MalformedFile";
    RiveErrorType[RiveErrorType["IncorrectArtboardName"] = 3] = "IncorrectArtboardName";
    RiveErrorType[RiveErrorType["IncorrectStateMachineName"] = 4] = "IncorrectStateMachineName";
    RiveErrorType[RiveErrorType["ViewModelInstanceNotFound"] = 6] = "ViewModelInstanceNotFound";
    RiveErrorType[RiveErrorType["IncorrectStateMachineInputName"] = 8] = "IncorrectStateMachineInputName";
})(RiveErrorType || (RiveErrorType = {}));
