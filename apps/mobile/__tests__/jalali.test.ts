import { expect, test } from "@jest/globals";

import {
  formatJalaliShort,
  getIranianWeekdayIndex,
  gregorianToJalali,
  isJalaliLeapYear,
  isoDateToJalali,
  jalaliMonthLength,
  jalaliToIsoDate,
  toEnDigits,
  toFaDigits,
} from "../lib/jalali";

test("Nowruz 1405 is 21 March 2026", () => {
  expect(gregorianToJalali(2026, 3, 21)).toEqual({ jy: 1405, jm: 1, jd: 1 });
  expect(jalaliToIsoDate(1405, 1, 1)).toBe("2026-03-21");
});

test("leap years have 30 days in Esfand", () => {
  expect(isJalaliLeapYear(1403)).toBe(true);
  expect(jalaliMonthLength(1403, 12)).toBe(30);
  expect(jalaliMonthLength(1404, 12)).toBe(29);
});

test("invalid ISO dates give null", () => {
  expect(isoDateToJalali("tomorrow")).toBeNull();
});

test("formats a Persian date", () => {
  expect(formatJalaliShort("2026-03-21")).toBe("۱ فروردین ۱۴۰۵");
});

test("the week starts on Saturday", () => {
  expect(getIranianWeekdayIndex(new Date(2026, 2, 21))).toBe(0);
});

test("converts digits both ways", () => {
  expect(toFaDigits(1405)).toBe("۱۴۰۵");
  expect(toEnDigits("۱۴۰۵")).toBe("1405");
});
