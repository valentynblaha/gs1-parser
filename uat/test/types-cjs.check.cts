// TypeScript CommonJS consumer: type-checked against the shipped dist/index.d.cts.
// Checked by `tsc -p .` (Vitest's typecheck cannot collect .cts files); never executed.

import { expectTypeOf, test } from "vitest";
import {
  DecodeResult,
  GS1Field,
  GS1Parser,
  type GS1DecodedData,
  type ParsedElement,
  type ParserOptions,
} from "@valentynb/gs1-parser";

test("CJS type declarations", () => {
  expectTypeOf(GS1Parser).constructorParameters.toEqualTypeOf<[options?: ParserOptions]>();
  expectTypeOf<GS1Parser["decode"]>().returns.toEqualTypeOf<DecodeResult>();
  expectTypeOf<DecodeResult["data"][GS1Field.GTIN]>().toEqualTypeOf<ParsedElement<GS1DecodedData> | undefined>();

  // Proves the declarations are real types and not `any`.
  // @ts-expect-error unknown option
  new GS1Parser({ notAnOption: true });
});
