import type { Article, Source } from "@/lib/guide/types";

const tokyoLife = (page: string, name: Source["name"]): Source => ({
  name,
  url: `https://tabunka.tokyo-tsunagari.or.jp/useful/guide/life/${page}.html`,
});
const rentalGuide: Source = {
  name: { vi: "Bộ Giao thông: sổ tay thuê nhà (tiếng Anh)", ja: "国土交通省: 部屋探しのガイドブック（英語）" },
  url: "https://www.mlit.go.jp/common/001317844.pdf",
};

export const home: Article[] = [
  {
    id: "renting",
    topic: "home",
    title: { vi: "Thuê nhà và trả nhà", ja: "部屋を借りる、返す" },
    lead: {
      vi: "Các khoản tiền ban đầu, điều cấm trong hợp đồng, và tiền sửa khi trả nhà.",
      ja: "はじめにかかるお金、契約のきまり、出るときの修理代。",
    },
    sections: [
      {
        title: { vi: "Tiền lúc đầu", ja: "はじめのお金" },
        points: [
          {
            vi: "Nên chuẩn bị khoảng 4 đến 7 tháng tiền nhà, gồm tiền cọc, tiền lễ, phí môi giới, phí bảo lãnh và tiền nhà trả trước.",
            ja: "家賃の4〜7か月分が目安です。敷金、礼金、仲介手数料、保証料、先に払う家賃などが入ります。",
          },
          {
            vi: "敷金 là tiền cọc, trả lại phần còn dư khi dọn đi. 礼金 là tiền cảm ơn chủ nhà, không trả lại.",
            ja: "敷金は預けるお金で、出るときに残りが戻ります。礼金は戻りません。",
          },
          {
            vi: "Phí môi giới: người thuê và chủ nhà cộng lại tối đa 1,1 tháng tiền nhà. Theo nguyên tắc mỗi bên trả tối đa 0,55 tháng, trừ khi bạn đồng ý trả nhiều hơn lúc nhờ tìm nhà.",
            ja: "仲介手数料は、借りる人と貸す人の合計で家賃の1.1か月分までです。原則は片方0.55か月分までで、頼むときに承諾した場合だけそれより多くなります。",
          },
          {
            vi: "Công ty bảo lãnh (保証会社) trả thay khi bạn trễ tiền nhà, sau đó sẽ đòi lại bạn. Đây không phải bảo hiểm.",
            ja: "保証会社は家賃が遅れたときに立て替え、後で本人に請求します。保険ではありません。",
          },
        ],
      },
      {
        title: { vi: "Trong lúc ở", ja: "住んでいる間" },
        points: [
          {
            vi: "Không cho người khác thuê lại hoặc đến ở chung khi chưa được chủ nhà đồng ý. Có thể bị buộc dọn đi.",
            ja: "大家さんの許可なく、又貸ししたり、ほかの人を住まわせたりしてはいけません。出ていくことになる場合があります。",
          },
          {
            vi: "Chụp ảnh các vết trầy, vết bẩn có sẵn ngay ngày nhận nhà và giữ lại.",
            ja: "入居した日に、はじめからある傷や汚れを写真にとっておきます。",
          },
        ],
      },
      {
        title: { vi: "Khi dọn đi", ja: "出るとき" },
        points: [
          {
            vi: "Báo trước bằng văn bản, thường là 1 đến 2 tháng. Xem đúng thời hạn trong hợp đồng của bạn.",
            ja: "ふつう1〜2か月前に、書面で知らせます。自分の契約書の期限を確かめてください。",
          },
          {
            vi: "Theo hướng dẫn của Bộ Giao thông, hao mòn do ở bình thường và do thời gian đã nằm trong tiền nhà. Bạn trả phần hư do cố ý hoặc bất cẩn. Hợp đồng có điều khoản riêng thì xét theo hợp đồng.",
            ja: "国土交通省のガイドラインでは、ふつうに住んでできた傷みや古くなった分は家賃に含まれます。わざと、または不注意でこわした分は借りた人が払います。契約に特別な決まりがあれば、それも見ます。",
          },
          {
            vi: "Thấy bị tính nhiều tiền quá: xin bảng kê chi tiết, chưa ký vội, và gọi 188 để hỏi.",
            ja: "請求が高すぎると思ったら、明細をもらい、すぐに署名せず、188に相談してください。",
          },
        ],
      },
    ],
    phones: [
      {
        name: { vi: "Tokyo: tư vấn đa ngôn ngữ (có tiếng Việt)", ja: "東京都多言語相談ナビ" },
        number: "0120-142-142",
        hours: {
          vi: "Cho người sống ở Tokyo. Thứ 2 đến thứ 6, 10:00–16:00, nghỉ ngày lễ. Miễn phí.",
          ja: "東京都に住む人向け。月〜金 10:00〜16:00（祝日は休み）。無料です。",
        },
      },
    ],
    sources: [
      rentalGuide,
      {
        name: { vi: "Bộ Giao thông: giới hạn phí môi giới", ja: "国土交通省: 仲介手数料の上限" },
        url: "https://www.mlit.go.jp/totikensangyo/const/1_6_bf_000013.html",
      },
      {
        name: { vi: "Bộ Giao thông: khôi phục nhà khi trả", ja: "国土交通省: 原状回復ガイドライン" },
        url: "https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk3_000020.html",
      },
      {
        name: { vi: "Tokyo: tư vấn đa ngôn ngữ", ja: "東京都: 多言語相談ナビ" },
        url: "https://www.seikatubunka.metro.tokyo.lg.jp/chiiki_tabunka/tabunka/tabunkasuishin/0000001565",
      },
    ],
    more: [
      {
        name: { vi: "Bộ Giao thông: tài liệu thuê nhà 14 ngôn ngữ (có tiếng Việt)", ja: "国土交通省: 14言語の部屋探し資料" },
        url: "https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk3_000017.html",
      },
    ],
  },
  {
    id: "garbage",
    topic: "home",
    title: { vi: "Đổ rác", ja: "ごみの出し方" },
    lead: {
      vi: "Mỗi thành phố một quy định. Đồ lớn phải đặt trước, đồ điện có cách riêng.",
      ja: "きまりは市区町村で違います。粗大ごみは予約、家電は別の方法です。",
    },
    sections: [
      {
        title: { vi: "Rác hằng ngày", ja: "ふだんのごみ" },
        points: [
          {
            vi: "Xem lịch và cách phân loại của thành phố bạn. Nhiều nơi có bản tiếng Việt.",
            ja: "住んでいる市区町村の分け方と収集日を見ます。外国語の案内がある所も多いです。",
          },
          {
            vi: "Đổ đúng ngày, đúng giờ buổi sáng, đúng chỗ quy định. Ví dụ quận Shinjuku là trước 8 giờ sáng.",
            ja: "決まった日の朝、決まった時間までに、決まった場所に出します。新宿区の例では朝8時までです。",
          },
          {
            vi: "Phân loại sai hoặc đổ sai ngày thì rác bị để lại.",
            ja: "分け方や日を間違えると、持っていってもらえません。",
          },
          {
            vi: "Bạn có thể nhập lịch ở mục Khu vực, app sẽ nhắc vào tối hôm trước.",
            ja: "「地域」に収集日を入れると、前の日の夜にアプリが知らせます。",
          },
        ],
      },
      {
        title: { vi: "Đồ lớn (粗大ごみ)", ja: "粗大ごみ" },
        points: [
          {
            vi: "Bàn, nệm, xe đạp...: đặt trước với thành phố qua điện thoại hoặc mạng và trả tiền. Sắp chuyển nhà thì đặt sớm.",
            ja: "机、ふとん、自転車などは、電話かネットで申し込み、お金を払います。引っ越しの前は早めに予約しましょう。",
          },
        ],
      },
      {
        title: { vi: "Tivi, tủ lạnh, máy giặt, điều hòa", ja: "テレビ、冷蔵庫、洗濯機、エアコン" },
        points: [
          {
            vi: "Không đổ như đồ lớn được. Nhờ cửa hàng nơi bạn đã mua, hoặc nơi bạn mua máy mới, và trả phí tái chế. Không có cửa hàng nhận thì hỏi thành phố.",
            ja: "粗大ごみには出せません。買った店か、新しく買う店に引き取りを頼み、リサイクル料金を払います。頼める店がないときは市区町村に聞きます。",
          },
        ],
      },
      {
        title: { vi: "Vứt bừa bãi", ja: "不法投棄" },
        points: [
          {
            vi: "Vứt rác ra đường, sông, núi hoặc bỏ lại ở bãi rác nơi khác là phạm pháp: tù đến 5 năm hoặc phạt đến 10 triệu yên, hoặc cả hai.",
            ja: "道や川、山などにごみを捨てるのは犯罪です。5年以下の拘禁刑か1,000万円以下の罰金、またはその両方です。",
          },
        ],
      },
    ],
    sources: [
      tokyoLife("04", { vi: "Tokyo: cách đổ rác", ja: "東京都つながり創生財団: ごみの出し方" }),
      {
        name: { vi: "Quận Shinjuku: đồ lớn", ja: "新宿区: 粗大ごみ" },
        url: "https://www.city.shinjuku.lg.jp/seikatsu/file09_01_00016.html",
      },
      {
        name: { vi: "Quận Shinjuku: rác đốt được", ja: "新宿区: 燃やすごみ" },
        url: "https://www.city.shinjuku.lg.jp/seikatsu/file09_01_00002.html",
      },
      {
        name: { vi: "Bộ Môi trường: bỏ đồ điện", ja: "環境省: 家電の引き取り" },
        url: "https://www.env.go.jp/recycle/kaden/qa/q05.html",
      },
      {
        name: { vi: "Luật xử lý rác thải (tiếng Nhật)", ja: "廃棄物の処理及び清掃に関する法律" },
        url: "https://laws.e-gov.go.jp/law/345AC0000000137",
      },
    ],
  },
  {
    id: "neighbours",
    topic: "home",
    title: { vi: "Tiếng ồn và hàng xóm", ja: "騒音とご近所" },
    lead: {
      vi: "Tường nhà mỏng. Giữ yên lặng từ tối muộn đến sáng sớm.",
      ja: "壁は薄いです。夜遅くから朝早くまでは静かに。",
    },
    sections: [
      {
        title: { vi: "Trong phòng", ja: "部屋の中" },
        points: [
          {
            vi: "Từ tối muộn đến sáng sớm: không nói to, mở nhạc lớn, hút bụi hay giặt máy. Không có một giờ chung cho cả nước, hãy xem nội quy tòa nhà.",
            ja: "夜遅くから朝早くまでは、大声、大きな音楽、掃除機、洗濯機をやめましょう。全国共通の時刻はないので、建物のきまりを見てください。",
          },
          {
            vi: "Tụ tập bạn bè, trẻ con chạy nhảy, đóng cửa mạnh là những việc dễ bị phàn nàn.",
            ja: "友だちとのパーティー、子どもが走る音、ドアを強く閉める音は苦情になりやすいです。",
          },
        ],
      },
      {
        title: { vi: "Hành lang và ban công", ja: "廊下とベランダ" },
        points: [
          {
            vi: "Không để rác hay đồ riêng ở hành lang, cầu thang. Không chặn lối thoát hiểm ở ban công.",
            ja: "廊下や階段にごみや自分の物を置きません。ベランダの避難の通り道もふさぎません。",
          },
          {
            vi: "Nhiều căn hộ cấm nuôi thú. Xem hợp đồng trước khi nuôi.",
            ja: "ペットを飼えない部屋が多いです。飼う前に契約を確かめます。",
          },
        ],
      },
      {
        title: { vi: "Khi có chuyện", ja: "困ったとき" },
        points: [
          {
            vi: "Hàng xóm ồn: đừng tự sang nói, hãy báo công ty quản lý nhà (管理会社).",
            ja: "となりがうるさいときは、直接言わずに管理会社に相談します。",
          },
        ],
      },
    ],
    sources: [
      tokyoLife("05", { vi: "Tokyo: phép sống ở Nhật", ja: "東京都つながり創生財団: 暮らしのルール" }),
      rentalGuide,
    ],
  },
];
