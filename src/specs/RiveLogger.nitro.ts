import { Android, Apple, type HybridObject } from 'react-native-nitro-modules';

@Apple({ language: 'swift', implementation: { className: 'HybridRiveLogger' } })
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridRiveLogger' },
})
export declare class RiveLogger extends HybridObject {
  constructor();
  setHandler(
    handler: (level: string, tag: string, message: string) => void
  ): void;
  resetHandler(): void;
  setLogLevel(level: string): void;
}

export * from '#nitro/RiveLogger';
