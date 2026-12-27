// Shared acceptance scenarios, run against every shipped bundle (ESM, CJS, IIFE).
// They only use the package's public exports and describe behavior from the
// user's point of view: barcode in, structured data out.

import { describe, expect, it } from "vitest";
import type * as GS1 from "@valentynb/gs1-parser";

export type GS1Api = typeof GS1;

const GS = "\x1D";

type Primitive = string | number | boolean | null;

interface ExpectedField {
  ai: string;
  type: "string" | "number" | "date" | "boolean" | "error";
  /** Expected `data` for non-date fields. */
  data?: Primitive;
  /** Expected calendar day [year, month (1-12), day] for date fields. */
  date?: [number, number, number];
  unit?: string;
  dataString?: string;
}

interface Scenario {
  name: string;
  barcode: string;
  options?: GS1.ParserOptions;
  isValid: boolean;
  codeName: string;
  denormalized: string;
  /** Every field the result is expected to contain, keyed by GS1Field value. */
  fields: Record<string, ExpectedField>;
}

const scenarios: Scenario[] = [
  {
    name: "README use case: GS1-128 with symbology id, prices, weight and ship-to postcode",
    barcode: "]C101040123456789011715012910ABC123" + GS + "39329784711" + GS + "310300052539224711" + GS + "42127649716",
    isValid: true,
    codeName: "GS1-128",
    denormalized: "(01)04012345678901(17)150129(10)ABC123(3932)4711(3103)000525(3922)4711(421)27649716",
    fields: {
      gtin: { ai: "01", type: "string", data: "04012345678901" },
      expDate: { ai: "17", type: "date", date: [2015, 1, 29], dataString: "150129" },
      batch: { ai: "10", type: "string", data: "ABC123" },
      priceISO2: { ai: "3932", type: "number", data: 47.11, unit: "978" },
      netWeightKg3: { ai: "3103", type: "number", data: 0.525, unit: "KGM" },
      price2: { ai: "3922", type: "number", data: 47.11 },
      shipToPostISO: { ai: "421", type: "string", data: "49716", unit: "276" },
    },
  },
  {
    name: "human-readable input with parentheses",
    barcode: "(01)04012345678901(17)150129(10)ABC123",
    isValid: true,
    codeName: "",
    denormalized: "(01)04012345678901(17)150129(10)ABC123",
    fields: {
      gtin: { ai: "01", type: "string", data: "04012345678901" },
      expDate: { ai: "17", type: "date", date: [2015, 1, 29] },
      batch: { ai: "10", type: "string", data: "ABC123" },
    },
  },
  {
    name: "GS1 DataMatrix with GTIN, expiry, lot and serial",
    barcode: "]d201095060001343521726123110LOT42" + GS + "21SER1",
    isValid: true,
    codeName: "GS1 DataMatrix",
    denormalized: "(01)09506000134352(17)261231(10)LOT42(21)SER1",
    fields: {
      gtin: { ai: "01", type: "string", data: "09506000134352" },
      expDate: { ai: "17", type: "date", date: [2026, 12, 31] },
      batch: { ai: "10", type: "string", data: "LOT42" },
      serial: { ai: "21", type: "string", data: "SER1" },
    },
  },
  {
    name: "GS1 QR Code",
    barcode: "]Q3010950600013435210ABC",
    isValid: true,
    codeName: "GS1 QR Code",
    denormalized: "(01)09506000134352(10)ABC",
    fields: {
      gtin: { ai: "01", type: "string", data: "09506000134352" },
      batch: { ai: "10", type: "string", data: "ABC" },
    },
  },
  {
    name: "SSCC (logistic unit label)",
    barcode: "00001234567890123456",
    isValid: true,
    codeName: "",
    denormalized: "(00)001234567890123456",
    fields: {
      sscc: { ai: "00", type: "string", data: "001234567890123456" },
    },
  },
  {
    name: "boolean AI (4321 dangerous goods)",
    barcode: "0101234567890128" + "43211",
    isValid: true,
    codeName: "",
    denormalized: "(01)01234567890128(4321)1",
    fields: {
      gtin: { ai: "01", type: "string", data: "01234567890128" },
      dangerousGoods: { ai: "4321", type: "boolean", data: true },
    },
  },
  {
    name: "invalid date is reported as an error field, not thrown",
    barcode: "010123456789012817991332",
    isValid: false,
    codeName: "",
    denormalized: "(01)01234567890128(17)991332",
    fields: {
      gtin: { ai: "01", type: "string", data: "01234567890128" },
      expDate: { ai: "17", type: "error", data: null, dataString: "991332" },
    },
  },
  {
    name: "option fncChar: custom separator",
    barcode: "0101234567890128|10LOT1|21S",
    options: { fncChar: "|" },
    isValid: true,
    codeName: "",
    denormalized: "(01)01234567890128(10)LOT1(21)S",
    fields: {
      gtin: { ai: "01", type: "string", data: "01234567890128" },
      batch: { ai: "10", type: "string", data: "LOT1" },
      serial: { ai: "21", type: "string", data: "S" },
    },
  },
  {
    name: "option lotMaxLength: lot without separator is cut at the given length",
    barcode: "0101234567890128" + "10ABCD21SER",
    options: { lotMaxLength: 4 },
    isValid: true,
    codeName: "",
    denormalized: "(01)01234567890128(10)ABCD(21)SER",
    fields: {
      gtin: { ai: "01", type: "string", data: "01234567890128" },
      batch: { ai: "10", type: "string", data: "ABCD" },
      serial: { ai: "21", type: "string", data: "SER" },
    },
  },
  {
    name: "option ignoreInvalidFields: unknown AI segment is skipped",
    barcode: "0101234567890128" + GS + "6XYZ" + GS + "10LOT",
    options: { ignoreInvalidFields: true },
    isValid: true,
    codeName: "",
    denormalized: "(01)01234567890128(10)LOT",
    fields: {
      gtin: { ai: "01", type: "string", data: "01234567890128" },
      batch: { ai: "10", type: "string", data: "LOT" },
    },
  },
];

/** Cross-realm safe (the IIFE runs in its own VM context with its own `Date`). */
function isDate(value: unknown): value is Date {
  return Object.prototype.toString.call(value) === "[object Date]";
}

function captureError(fn: () => unknown): { name: string; message: string } | undefined {
  try {
    fn();
  } catch (e) {
    const err = e as { name: string; message: string };
    return { name: err.name, message: err.message };
  }
  return undefined;
}

export function describeAcceptance(label: string, api: GS1Api): void {
  describe(`[${label}] public API surface`, () => {
    it("exposes the documented runtime exports", () => {
      expect(typeof api.GS1Parser).toBe("function");
      expect(typeof api.DecodeResult).toBe("function");
      expect(typeof api.GS1Field).toBe("object");
      expect(typeof api.ElementType).toBe("object");
    });

    it("keeps enum values stable", () => {
      expect(api.GS1Field.GTIN).toBe("gtin");
      expect(api.GS1Field.SSCC).toBe("sscc");
      expect(api.GS1Field.BATCH).toBe("batch");
      expect(api.GS1Field.EXP_DATE).toBe("expDate");
      expect(api.GS1Field.SERIAL).toBe("serial");
      expect({ ...api.ElementType }).toEqual({
        String: "string",
        Number: "number",
        Date: "date",
        Boolean: "boolean",
        Error: "error",
        UNDEFINED: "",
      });
    });

    it("returns DecodeResult instances", () => {
      const result = new api.GS1Parser().decode("0101234567890128");
      expect(result).toBeInstanceOf(api.DecodeResult);
    });
  });

  describe(`[${label}] decoding scenarios`, () => {
    for (const s of scenarios) {
      it(s.name, () => {
        const result = new api.GS1Parser(s.options).decode(s.barcode);

        expect(result.isValid).toBe(s.isValid);
        expect(result.codeName).toBe(s.codeName);
        expect(result.denormalized).toBe(s.denormalized);
        expect(Object.keys(result.data).sort()).toEqual(Object.keys(s.fields).sort());

        for (const [key, want] of Object.entries(s.fields)) {
          const got = result.data[key as GS1.GS1Field]!;
          expect(got.ai, `${key}.ai`).toBe(want.ai);
          expect(got.type, `${key}.type`).toBe(want.type);
          expect(typeof got.dataTitle, `${key}.dataTitle`).toBe("string");
          if (want.unit !== undefined) expect(got.unit, `${key}.unit`).toBe(want.unit);
          if (want.dataString !== undefined) expect(got.dataString, `${key}.dataString`).toBe(want.dataString);
          if (want.data !== undefined) expect(got.data, `${key}.data`).toBe(want.data);
          if (want.date) {
            expect(isDate(got.data), `${key}.data is a Date`).toBe(true);
            const d = got.data as Date;
            expect([d.getFullYear(), d.getMonth() + 1, d.getDate()], `${key}.data`).toEqual(want.date);
          }
        }
      });
    }

    it("option utcTimestamps: dates are UTC midnight", () => {
      const result = new api.GS1Parser({ utcTimestamps: true }).decode("011234567890123217260101");
      const d = result.data[api.GS1Field.EXP_DATE]!.data;
      expect(isDate(d)).toBe(true);
      expect((d as Date).toISOString()).toBe("2026-01-01T00:00:00.000Z");
    });

    it("setOptions changes the behavior of an existing parser", () => {
      const parser = new api.GS1Parser();
      parser.setOptions({ fncChar: "|" });
      expect(parser.decode("0101234567890128|10LOT1|21S").denormalized).toBe("(01)01234567890128(10)LOT1(21)S");
    });

    it("throws a BarcodeError on an empty barcode", () => {
      const err = captureError(() => new api.GS1Parser().decode(""));
      expect(err?.name).toBe("BarcodeError");
    });

    it("throws an InvalidAiError on an unknown AI by default", () => {
      const err = captureError(() => new api.GS1Parser().decode("0101234567890128" + GS + "6XYZ" + GS + "10LOT"));
      expect(err?.name).toBe("InvalidAiError");
    });
  });
}
