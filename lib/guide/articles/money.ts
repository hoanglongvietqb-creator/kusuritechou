import type { Article, Phone, Source } from "@/lib/guide/types";

export const labourPhones: Phone[] = [
  {
    name: { vi: "Tư vấn lao động (tiếng Việt, ban ngày)", ja: "外国人労働者向け相談ダイヤル（ベトナム語）" },
    number: "0570-001-706",
    hours: {
      vi: "Thứ 2 đến thứ 6, 10:00–15:00, nghỉ trưa 12:00–13:00. Có tính cước.",
      ja: "月〜金 10:00〜15:00（12:00〜13:00は休み）。通話料がかかります。",
    },
  },
  {
    name: { vi: "Tư vấn lao động (tiếng Việt, tối và cuối tuần)", ja: "労働条件相談ほっとライン（ベトナム語）" },
    number: "0120-531-406",
    hours: {
      vi: "Thứ 3, 4, 6, 7, chủ nhật. Ngày thường 17:00–22:00, cuối tuần và ngày lễ 9:00–21:00. Miễn phí.",
      ja: "火・水・金・土・日。平日17:00〜22:00、土日祝9:00〜21:00。無料です。",
    },
  },
];

const labourSource: Source = {
  name: { vi: "Bộ Lao động: tư vấn cho người nước ngoài", ja: "厚生労働省: 外国語での労働相談" },
  url: "https://www.check-roudou.mhlw.go.jp/soudan/foreigner.html",
};

export const money: Article[] = [
  {
    id: "tax",
    topic: "money",
    title: { vi: "Thuế thu nhập và thuế cư trú", ja: "所得税と住民税" },
    lead: {
      vi: "Ai phải khai thuế, hạn khai năm 2027, người phụ thuộc ở quê nhà.",
      ja: "確定申告が必要な人、2027年の期間、海外の家族の扶養。",
    },
    sections: [
      {
        title: { vi: "Thuế thu nhập (所得税)", ja: "所得税" },
        points: [
          {
            vi: "Người đi làm công ty thường được công ty quyết toán cuối năm (年末調整), nên không phải tự khai.",
            ja: "会社員の多くは、会社の年末調整で計算が終わるので、自分で申告する必要はありません。",
          },
          {
            vi: "Phải tự khai (確定申告) nếu lương trên 20 triệu yên, hoặc có thu nhập khác ngoài lương trên 200.000 yên. Làm từ hai nơi trở lên cũng có thể phải khai.",
            ja: "給与が2,000万円を超える人や、給与のほかの所得が20万円を超える人は確定申告をします。2か所以上で働く人も必要なことがあります。",
          },
          {
            vi: "Khai cho thu nhập năm 2026: từ 16/2 đến 15/3/2027.",
            ja: "2026年分の確定申告の期間は、2027年2月16日から3月15日までです。",
          },
        ],
      },
      {
        title: { vi: "Thuế cư trú (住民税)", ja: "住民税" },
        points: [
          {
            vi: "Ai có địa chỉ ở Nhật vào ngày 1/1 thì phải đóng, tính theo thu nhập năm trước. Vì vậy nghỉ việc hoặc về nước rồi vẫn có thể nhận giấy báo thuế.",
            ja: "1月1日に日本に住所がある人が、前の年の所得をもとに払います。仕事をやめたり帰国したりした後でも、払うことがあります。",
          },
          {
            vi: "Không nộp thuế có thể khiến đơn gia hạn visa không được duyệt. Nếu khó khăn, hãy đến quầy thuế của tòa thị chính hỏi trước hạn nộp.",
            ja: "税金を払わないと、在留期間の更新などが許可されないことがあります。払うのが難しいときは、期限の前に市区町村の窓口に相談してください。",
          },
        ],
      },
      {
        title: { vi: "Khai người phụ thuộc ở nước ngoài", ja: "海外にいる家族の扶養控除" },
        points: [
          {
            vi: "Cần giấy tờ chứng minh quan hệ gia đình và giấy tờ gửi tiền, kèm bản dịch tiếng Nhật nếu là tiếng nước ngoài. Giữ biên lai chuyển khoản của từng người.",
            ja: "親族関係書類と送金関係書類が必要です。外国語の書類には日本語訳をつけます。家族それぞれへの送金の控えをとっておきましょう。",
          },
          {
            vi: "Người từ 30 đến 69 tuổi chỉ được tính khi du học ở nước ngoài, là người khuyết tật, hoặc trong năm được bạn gửi từ 380.000 yên trở lên.",
            ja: "30歳から69歳の家族は、留学中の人、障害がある人、1年に38万円以上の送金を受けた人だけが対象です。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Sở thuế: hướng dẫn khai thuế năm 2026", ja: "国税庁: 令和8年分 確定申告の手引き" },
        url: "https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2026/pdf/060.pdf",
      },
      {
        name: { vi: "Sở thuế: người phụ thuộc ở nước ngoài", ja: "国税庁: 国外居住親族の扶養控除" },
        url: "https://www.nta.go.jp/publication/pamph/pdf/0022009-107_02.pdf",
      },
      {
        name: { vi: "Bộ Nội vụ: thuế cư trú (tiếng Nhật)", ja: "総務省: 外国人の方の個人住民税" },
        url: "https://www.soumu.go.jp/main_content/000679117.pdf",
      },
    ],
    more: [
      {
        name: { vi: "Bộ Nội vụ: thuế cư trú (tiếng Việt)", ja: "総務省: 個人住民税（ベトナム語）" },
        url: "https://www.soumu.go.jp/main_content/000679122.pdf",
      },
    ],
  },
  {
    id: "pension",
    topic: "money",
    title: { vi: "Lương hưu", ja: "年金" },
    lead: {
      vi: "Từ 20 đến 59 tuổi sống ở Nhật đều phải tham gia. Khó khăn thì xin miễn giảm.",
      ja: "日本に住む20〜59歳は全員加入。払えないときは免除の制度があります。",
    },
    sections: [
      {
        title: { vi: "Ai tham gia loại nào", ja: "どの年金に入るか" },
        points: [
          {
            vi: "Đi làm công ty và đủ điều kiện: tham gia lương hưu công ty (厚生年金), tiền được trừ vào lương.",
            ja: "会社で働き条件を満たす人は厚生年金に入ります。保険料は給与から引かれます。",
          },
          {
            vi: "Người khác từ 20 đến 59 tuổi: tham gia lương hưu quốc dân (国民年金). Từ tháng 4/2026 đến tháng 3/2027 là 17.920 yên mỗi tháng.",
            ja: "そのほかの20〜59歳の人は国民年金に入ります。2026年4月から2027年3月は月17,920円です。",
          },
          {
            vi: "Nghỉ việc mà chưa vào công ty mới: đến tòa thị chính đổi sang lương hưu quốc dân trong 14 ngày, tính từ ngày sau ngày nghỉ.",
            ja: "会社をやめて次の会社に入らないときは、退職日の翌日から14日以内に市区町村で国民年金に切り替えます。",
          },
        ],
      },
      {
        title: { vi: "Khi không đủ tiền đóng", ja: "払えないとき" },
        points: [
          {
            vi: "Đừng bỏ mặc, hãy nộp đơn xin miễn hoặc giảm (免除) ở tòa thị chính. Người từ 20 đến dưới 50 tuổi còn có thể xin hoãn đóng (納付猶予).",
            ja: "そのままにせず、市区町村で免除を申請してください。20歳以上50歳未満の人には納付猶予もあります。",
          },
          {
            vi: "Có thể xin cho những tháng đã qua, lùi tối đa 2 năm 1 tháng. Nhưng nếu xin sau khi bị bệnh hay tai nạn thì không được tính cho lương hưu khuyết tật.",
            ja: "2年1か月前までさかのぼって申請できます。ただし、病気やけがの後に申請しても、障害年金の条件には数えられません。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Cơ quan Lương hưu: lương hưu quốc dân", ja: "日本年金機構: 国民年金（やさしい日本語）" },
        url: "https://www.nenkin.go.jp/international/simplejapanese/japanese-system/nationalpension/nationalpension.html",
      },
      {
        name: { vi: "Cơ quan Lương hưu: khi nghỉ việc", ja: "日本年金機構: 会社を退職したとき" },
        url: "https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html",
      },
      {
        name: { vi: "Cơ quan Lương hưu: miễn và hoãn đóng", ja: "日本年金機構: 免除・納付猶予" },
        url: "https://www.nenkin.go.jp/service/kokunen/menjo/20150428.html",
      },
    ],
  },
  {
    id: "bank",
    topic: "money",
    title: { vi: "Ngân hàng và gửi tiền về nước", ja: "銀行と海外送金" },
    lead: {
      vi: "Báo thẻ cư trú mới, không bán tài khoản, chỉ gửi tiền qua nơi có giấy phép.",
      ja: "新しい在留カードを銀行に知らせる、口座を売らない、許可のある会社で送金する。",
    },
    sections: [
      {
        title: { vi: "Tài khoản của bạn", ja: "自分の口座" },
        points: [
          {
            vi: "Khi đổi địa chỉ, hạn visa, tư cách lưu trú hoặc nơi làm việc, báo ngay cho ngân hàng. Gia hạn visa xong thì đưa thẻ mới cho ngân hàng xem.",
            ja: "住所、在留期限、在留資格、仕事先が変わったら、すぐ銀行に知らせます。在留期間を更新したら、新しいカードを銀行に見せてください。",
          },
          {
            vi: "Bán, cho hoặc cho mượn tài khoản, thẻ ngân hàng là phạm tội: tù đến 3 năm hoặc phạt đến 5 triệu yên. Bạn cũng có thể mất visa.",
            ja: "口座やキャッシュカードを売る、あげる、貸すことは犯罪です。3年以下の拘禁刑または500万円以下の罰金になり、日本にいられなくなることもあります。",
          },
          {
            vi: "Cẩn thận với \"việc nhẹ\" trên mạng: nhận tiền vào tài khoản rồi chuyển đi cho người khác cũng bị phạt.",
            ja: "「口座に入ったお金を送るだけ」のアルバイトも罰せられます。SNSの誘いに気をつけてください。",
          },
        ],
      },
      {
        title: { vi: "Gửi tiền về nước", ja: "海外へ送金する" },
        points: [
          {
            vi: "Chỉ dùng ngân hàng hoặc công ty chuyển tiền có giấy phép, đăng ký của Nhật. Nhờ người trên mạng xã hội chuyển hộ là phạm pháp và dễ mất tiền.",
            ja: "日本の免許や登録がある銀行・資金移動業者だけを使います。SNSで頼む送金は違法で、お金を失う危険があります。",
          },
          {
            vi: "Giữ biên lai gửi tiền. Sẽ cần khi khai người phụ thuộc ở nước ngoài.",
            ja: "送金の控えをとっておきます。海外の家族の扶養控除に使います。",
          },
        ],
      },
    ],
    phones: [
      {
        name: { vi: "Cơ quan Dịch vụ tài chính (FSA)", ja: "金融庁 金融サービス利用者相談室" },
        number: "0570-016811",
        hours: { vi: "Ngày thường 10:00–17:00", ja: "平日10:00〜17:00" },
      },
    ],
    sources: [
      {
        name: { vi: "Cảnh sát: poster cho người nước ngoài (có tiếng Việt)", ja: "警察庁: 口座についてのポスター" },
        url: "https://www.npa.go.jp/english/bureau/organized_crime_department/poster.pdf",
      },
      {
        name: { vi: "Cảnh sát: mức phạt mới từ 10/7/2026", ja: "警察庁: 2026年7月10日からの罰則" },
        url: "https://www.npa.go.jp/sosikihanzai/jafic/hourei/260610/05_sankousiryou.pdf",
      },
      {
        name: { vi: "FSA: tài khoản và gửi tiền (tiếng Nhật)", ja: "金融庁: 預金口座と送金" },
        url: "https://www.fsa.go.jp/user/01.japanese_2024.pdf",
      },
    ],
    more: [
      {
        name: { vi: "FSA: tài khoản và gửi tiền (tiếng Việt)", ja: "金融庁: 預金口座と送金（ベトナム語）" },
        url: "https://www.fsa.go.jp/user/07.vietnamese_2024.pdf",
      },
    ],
  },
  {
    id: "job-loss",
    topic: "money",
    title: { vi: "Nghỉ việc, mất việc", ja: "仕事をやめたとき、失ったとき" },
    lead: {
      vi: "Trợ cấp thất nghiệp, các việc phải báo trong 14 ngày và nơi tư vấn tiếng Việt.",
      ja: "失業中の給付、14日以内の手続き、外国語での相談先。",
    },
    sections: [
      {
        title: { vi: "Trợ cấp thất nghiệp", ja: "雇用保険の給付" },
        points: [
          {
            vi: "Nói chung cần có bảo hiểm việc làm (雇用保険) tổng cộng 12 tháng trong 2 năm trước khi nghỉ. Bị sa thải hoặc công ty phá sản: 6 tháng trong 1 năm trước đó.",
            ja: "原則、やめる前の2年間に雇用保険の期間が通算12か月以上必要です。解雇や倒産のときは、前の1年間に6か月以上です。",
          },
          {
            vi: "Người làm từ 20 giờ mỗi tuần và dự kiến làm từ 31 ngày trở lên thuộc diện tham gia. Xem phiếu lương có dòng 雇用保険 không.",
            ja: "週20時間以上、31日以上働く見込みの人が対象です。給与明細に「雇用保険」があるか見てください。",
          },
          {
            vi: "Nhận giấy nghỉ việc (離職票) từ công ty rồi đến Hello Work nơi bạn sống càng sớm càng tốt. Thời hạn nhận thường chỉ là 1 năm kể từ ngày sau khi nghỉ.",
            ja: "会社から離職票をもらい、早めに住所地のハローワークへ行きます。受け取れる期間は、原則、やめた日の翌日から1年間です。",
          },
          {
            vi: "Tự xin nghỉ thì sau 7 ngày đầu thường phải chờ thêm 1 tháng, có trường hợp 3 tháng.",
            ja: "自分の都合でやめたときは、最初の7日の後、原則1か月（3か月のこともあります）待ちます。",
          },
        ],
      },
      {
        title: { vi: "Việc phải làm trong 14 ngày", ja: "14日以内にすること" },
        points: [
          {
            vi: "Báo Cục xuất nhập cảnh là đã nghỉ việc, với các visa phải báo (xem bài Thẻ cư trú).",
            ja: "届け出が必要な在留資格の人は、やめたことを入管に届け出ます（「在留カード」のページ）。",
          },
          {
            vi: "Nếu chưa vào công ty mới: đến tòa thị chính đổi sang bảo hiểm y tế quốc dân và lương hưu quốc dân.",
            ja: "次の会社にすぐ入らないときは、市区町村で国民健康保険と国民年金に切り替えます。",
          },
        ],
      },
    ],
    phones: labourPhones,
    sources: [
      {
        name: { vi: "Hello Work: trợ cấp cơ bản", ja: "ハローワーク: 基本手当" },
        url: "https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html",
      },
      {
        name: { vi: "Bộ Lao động: hỏi đáp về trợ cấp", ja: "厚生労働省: 雇用保険のQ&A" },
        url: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000139508.html",
      },
      {
        name: { vi: "Bộ Lao động: ai được tham gia", ja: "厚生労働省: 雇用保険の対象" },
        url: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000140565.html",
      },
      labourSource,
    ],
  },
];
