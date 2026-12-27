// TypeScript ESM consumer: type-checked against the shipped dist/index.d.ts.

import { expectTypeOf, test } from "vitest";
import {
  DecodeResult,
  ElementType,
  GS1Field,
  GS1Parser,
  type GS1DecodedData,
  type ParsedElement,
  type ParserOptions,
} from "@valentynb/gs1-parser";

test("ESM type declarations", () => {
  expectTypeOf(GS1Parser).constructorParameters.toEqualTypeOf<[options?: ParserOptions]>();
  expectTypeOf<GS1Parser["decode"]>().parameters.toEqualTypeOf<[barcode: string]>();
  expectTypeOf<GS1Parser["decode"]>().returns.toEqualTypeOf<DecodeResult>();
  expectTypeOf<GS1Parser["setOptions"]>().parameters.toEqualTypeOf<[options: Partial<ParserOptions>]>();

  expectTypeOf<DecodeResult["isValid"]>().toEqualTypeOf<boolean>();
  expectTypeOf<DecodeResult["codeName"]>().toEqualTypeOf<string>();
  expectTypeOf<DecodeResult["denormalized"]>().toEqualTypeOf<string>();
  expectTypeOf<DecodeResult["data"][GS1Field.GTIN]>().toEqualTypeOf<ParsedElement<GS1DecodedData> | undefined>();

  expectTypeOf<ParsedElement<GS1DecodedData>["type"]>().toEqualTypeOf<ElementType>();
  expectTypeOf<GS1DecodedData>().toEqualTypeOf<string | number | Date | boolean | null>();

  expectTypeOf<{
    fncChar: string;
    lotMaxLength: number;
    utcTimestamps: boolean;
    ignoreInvalidFields: boolean;
  }>().toExtend<ParserOptions>();

  // Proves the declarations are real types and not `any`.
  // @ts-expect-error unknown option
  new GS1Parser({ notAnOption: true });
});
