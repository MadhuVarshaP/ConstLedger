declare module "brotli" {
  export function compress(
    input: Buffer | Uint8Array,
    options?: { quality?: number }
  ): Uint8Array
  export function decompress(input: Buffer | Uint8Array): Uint8Array
}

