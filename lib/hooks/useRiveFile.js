import { useState, useEffect, useMemo, useRef } from 'react';
import { Image } from 'react-native';
import { RiveFileFactory } from '../core/RiveFile';
import { callDispose } from '../core/callDispose';
import { useRetainedEffect } from './useRetainedEffect';
function isUriInput(input) {
    return input != null && typeof input === 'object' && 'uri' in input;
}
function isRiveImage(value) {
    return (value !== null &&
        typeof value === 'object' &&
        '__type' in value &&
        value.__type === 'HybridObject<RiveImage>');
}
function parsePossibleSources(asset) {
    if (isRiveImage(asset)) {
        return { image: asset };
    }
    const { source, type } = asset;
    if (typeof source === 'number') {
        const resolvedAsset = Image.resolveAssetSource(source);
        if (resolvedAsset && resolvedAsset.uri) {
            return { sourceAssetId: resolvedAsset.uri, type };
        }
        else {
            throw new Error('Invalid asset source provided.');
        }
    }
    const uri = source.uri;
    if (typeof source === 'object' && uri) {
        return { sourceUrl: uri, type };
    }
    const fileName = source.fileName;
    const path = source.path;
    if (typeof source === 'object' && fileName) {
        const result = { sourceAsset: fileName, type };
        if (path) {
            result.path = path;
        }
        return result;
    }
    throw new Error('Invalid source provided.');
}
function transformFilesHandledMapping(mapping) {
    const transformedMapping = {};
    if (mapping === undefined) {
        return undefined;
    }
    Object.entries(mapping).forEach(([key, asset]) => {
        transformedMapping[key] = parsePossibleSources(asset);
    });
    return transformedMapping;
}
export function useRiveFile(input, options = {}) {
    const [result, setResult] = useState({
        riveFile: undefined,
        isLoading: true,
        error: null,
    });
    const referencedAssets = useMemo(() => transformFilesHandledMapping(options.referencedAssets), [options.referencedAssets]);
    const initialReferencedAssets = useRef(referencedAssets);
    const inputKind = isUriInput(input) ? 'uri' : 'primitive';
    const inputValue = isUriInput(input) ? input.uri : input;
    useRetainedEffect(() => {
        let currentFile = null;
        let cancelled = false;
        const loadRiveFile = async () => {
            try {
                const currentInput = inputKind === 'uri'
                    ? { uri: inputValue }
                    : inputValue;
                if (currentInput == null) {
                    setResult({
                        riveFile: null,
                        isLoading: false,
                        error: new Error('No Rive file input provided.'),
                    });
                    return;
                }
                if (typeof currentInput === 'string') {
                    if (currentInput.startsWith('http://') ||
                        currentInput.startsWith('https://')) {
                        currentFile = await RiveFileFactory.fromURL(currentInput, initialReferencedAssets.current);
                    }
                    else {
                        currentFile = await RiveFileFactory.fromResource(currentInput, initialReferencedAssets.current);
                    }
                }
                else if (typeof currentInput === 'number' || 'uri' in currentInput) {
                    currentFile = await RiveFileFactory.fromSource(currentInput, initialReferencedAssets.current);
                }
                else if (currentInput instanceof ArrayBuffer) {
                    currentFile = await RiveFileFactory.fromBytes(currentInput, initialReferencedAssets.current);
                }
                if (cancelled) {
                    if (currentFile)
                        callDispose(currentFile);
                    return;
                }
                setResult({ riveFile: currentFile, isLoading: false, error: null });
            }
            catch (err) {
                if (cancelled)
                    return;
                console.error(err);
                setResult({
                    riveFile: null,
                    isLoading: false,
                    error: err instanceof Error ? err : new Error('Failed to load Rive file'),
                });
            }
        };
        loadRiveFile();
        return () => {
            cancelled = true;
            if (currentFile) {
                callDispose(currentFile);
            }
        };
    }, [inputKind, inputValue]);
    const { riveFile } = result;
    useEffect(() => {
        if (initialReferencedAssets.current !== referencedAssets) {
            if (riveFile && referencedAssets) {
                riveFile.updateReferencedAssets({ data: referencedAssets });
                initialReferencedAssets.current = referencedAssets;
            }
        }
    }, [referencedAssets, riveFile]);
    return {
        riveFile: result.riveFile,
        isLoading: result.isLoading,
        error: result.error,
    };
}
