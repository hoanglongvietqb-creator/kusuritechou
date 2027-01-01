/**
 * A wrong digit here is dangerous. Every number was read on the operator's own
 * page (see `source`) on CHECKED_ON. Do the same before adding or changing one.
 */
export const CHECKED_ON = "2027年1月1日";

export type EmergencyContact = {
  number: string;
  name: string;
  note: string;
  source: string;
};

export const URGENT: EmergencyContact[] = [
  {
    number: "119",
    name: "救急車・消防",
    note: "急な病気、大けが、火事",
    source:
      "https://www.fdma.go.jp/publication/hakusho/r7/chapter2/section1/69245.html",
  },
  {
    number: "110",
    name: "警察",
    note: "事件、事故",
    source: "https://www.npa.go.jp/hakusyo/r06/honbun/html/aa2232000.html",
  },
  {
    number: "118",
    name: "海上保安庁",
    note: "海での事故、事件",
    source: "https://www.kaiho.mlit.go.jp/info/joho/tel118.html",
  },
];

export const GROUPS: { title: string; contacts: EmergencyContact[] }[] = [
  {
    title: "受診や救急車を迷ったとき",
    contacts: [
      {
        number: "#7119",
        name: "救急安心センター",
        note: "救急車を呼ぶか、病院へ行くかを相談できます。使えない地域があり、受付時間も地域で異なります。つながらず急を要するときは119へ。",
        source:
          "https://www.fdma.go.jp/mission/enrichment/appropriate/items/appropriate006_01_kyukyu_anshin_02.pdf",
      },
      {
        number: "#8000",
        name: "こども医療電話相談",
        note: "夜間や休日の、子どもの急な病気の相談。受付時間は都道府県で異なります。",
        source: "https://www.mhlw.go.jp/topics/2006/10/tp1010-3.html",
      },
    ],
  },
  {
    title: "薬や洗剤などを誤って飲んだとき",
    contacts: [
      {
        number: "072-727-2499",
        name: "大阪中毒110番",
        note: "24時間、365日。意識がない、けいれんしているなどの場合は、先に119へ。",
        source: "https://www.j-poison-ic.jp/110serviece/",
      },
      {
        number: "029-852-9999",
        name: "つくば中毒110番",
        note: "24時間、365日。",
        source: "https://www.j-poison-ic.jp/110serviece/",
      },
    ],
  },
  {
    title: "外国語での相談",
    contacts: [
      {
        number: "03-6233-9266",
        name: "AMDA国際医療情報センター",
        note: "医療の相談。平日10:00〜16:00（祝日と12/29〜1/3は休み）。ベトナム語は対応する日が決まっていません。",
        source: "https://www.amdamedicalcenter.com/",
      },
      {
        number: "0120-279-338",
        name: "よりそいホットライン",
        note: "暮らしの困りごとや悩みの相談。つながったら「2」を押すと外国語（毎日10:00〜22:00）。ベトナム語など10言語で、曜日により異なります。福島県からは0120-279-226。",
        source: "https://www.since2011.net/yorisoi/n2/",
      },
    ],
  },
  {
    title: "警察への相談、災害のとき",
    contacts: [
      {
        number: "#9110",
        name: "警察相談専用電話",
        note: "急ぎではない相談。夜間や休日は、当直または録音での案内になります。",
        source: "https://www.npa.go.jp/bureau/soumu/soudan/soudanmadoguti.pdf",
      },
      {
        number: "171",
        name: "災害用伝言ダイヤル",
        note: "大きな災害のときだけ使えます。家族の安否を録音、再生できます。",
        source: "https://www.ntt-east.co.jp/saigai/voice171/",
      },
    ],
  },
];

/** "#" would otherwise start a URL fragment. */
export function telHref(number: string): string {
  return `tel:${number.replace(/-/g, "").replace("#", "%23")}`;
}
