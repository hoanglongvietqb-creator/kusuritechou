import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addressKey,
  cleanPhone,
  matchPhones,
  sameFacilityName,
} from "./facility-phones";

test("the same address in both spellings gives one key", () => {
  for (const [a, b] of [
    ["東京都板橋区蓮根２－３１－１２　ケンエービル２Ｆ", "〒174－0046板橋区蓮根二丁目３１番１２号　ケンエービル２階"],
    ["東京都国分寺市東恋ケ窪２－３６－１０", "〒185－0014国分寺市東恋ヶ窪二丁目３６番地１０"],
    ["群馬県佐波郡玉村町上之手１６３６ー１", "〒370－1127佐波郡玉村町大字上之手１６３６番地１"],
    ["東京都港区芝十二丁目１番", "港区芝12-1"],
  ]) {
    assert.ok(addressKey(a));
    assert.equal(addressKey(a), addressKey(b));
  }
  assert.notEqual(addressKey("東京都港区芝１－２－３"), addressKey("東京都港区芝１－２－４"));
  assert.equal(addressKey("千葉県山武市蓮沼イ"), null);
});

test("names match with or without the operator", () => {
  assert.ok(sameFacilityName("医療法人社団美成会　ひらつかクリニック", "ひらつかクリニック"));
  assert.ok(sameFacilityName("新所沢清和病院", "医療法人　清和会　新所沢清和病院"));
  assert.ok(!sameFacilityName("宮下内科循環器クリニック", "三沢医院"));
  assert.ok(!sameFacilityName("佐久地域平日夜間急病診療センター", "佐久市立国保　浅間総合病院"));
});

test("only readable phone numbers are kept", () => {
  assert.equal(cleanPhone("０３-5280-1166"), "03-5280-1166");
  for (const bad of ["", "5280-1166", "03-5280", "119", "03-5280-1166 内線2"]) {
    assert.equal(cleanPhone(bad), null, bad);
  }
});

test("a number is used only when nothing competes for it", () => {
  const at = "東京都港区芝１－２－３";
  const one = { id: "1", name: "芝内科クリニック", address: at };
  const entry = { name: "芝内科クリニック", address: "〒105－0014港区芝一丁目２番３号", phone: "03-1111-1111" };
  assert.deepEqual([...matchPhones([one], [entry])], [["1", "03-1111-1111"]]);
  assert.equal(matchPhones([{ ...one, name: "芝眼科" }], [entry]).size, 0);
  assert.equal(matchPhones([{ ...one, address: "東京都港区芝１－２－４" }], [entry]).size, 0);
  assert.equal(matchPhones([one], [entry, { ...entry, phone: "03-2222-2222" }]).size, 0);
  assert.equal(matchPhones([one, { ...one, id: "2" }], [entry]).size, 0);
  const noNumber = { ...one, address: "東京都港区芝" };
  assert.equal(matchPhones([noNumber], [{ ...entry, address: "港区芝" }]).size, 0);
});
