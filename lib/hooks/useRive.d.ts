import type { RiveViewRef } from '@rive-app/react-native';
export declare function useRive(): {
    riveRef: import("react").RefObject<RiveViewRef | null>;
    riveViewRef: RiveViewRef | null | undefined;
    setHybridRef: {
        f: (node: RiveViewRef | null) => void;
    };
};
