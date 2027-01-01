import type { Article, Phone, Source } from "@/lib/guide/types";

const immigrationAct: Source = {
  name: { vi: "Luật xuất nhập cảnh (tiếng Nhật)", ja: "出入国管理及び難民認定法" },
  url: "https://laws.e-gov.go.jp/law/326CO0000000319",
};
const residentAct: Source = {
  name: { vi: "Luật đăng ký cư trú (tiếng Nhật)", ja: "住民基本台帳法" },
  url: "https://laws.e-gov.go.jp/law/342AC0000000081",
};

const immigrationPhone: Phone = {
  name: {
    vi: "Trung tâm thông tin xuất nhập cảnh (có tiếng Việt)",
    ja: "外国人在留総合インフォメーションセンター",
  },
  number: "0570-013904",
  hours: { vi: "Ngày thường 8:30–17:15", ja: "平日8:30〜17:15" },
};

export const papers: Article[] = [
  {
    id: "residence-card",
    topic: "papers",
    title: { vi: "Thẻ cư trú và gia hạn visa", ja: "在留カードと在留期間の更新" },
    lead: {
      vi: "Mang thẻ theo người, làm gì khi mất thẻ, gia hạn và báo khi đổi công ty.",
      ja: "カードの携帯、なくしたとき、更新、転職したときの届け出。",
    },
    sections: [
      {
        title: { vi: "Hằng ngày", ja: "ふだん" },
        points: [
          {
            vi: "Từ 16 tuổi trở lên phải luôn mang thẻ cư trú (在留カード) theo người. Không mang có thể bị phạt đến 200.000 yên.",
            ja: "16歳以上の人は、在留カードをいつも持ち歩かなければなりません。持っていないと20万円以下の罰金になることがあります。",
          },
          {
            vi: "Mất thẻ: xin cấp lại ở cục xuất nhập cảnh trong 14 ngày kể từ ngày biết là mất. Nếu biết khi đang ở nước ngoài thì tính từ ngày quay lại Nhật.",
            ja: "なくしたとき: 気づいた日から14日以内に、入管で再交付を申請します。海外で気づいたときは、日本に戻った日から数えます。",
          },
        ],
      },
      {
        title: { vi: "Gia hạn", ja: "更新" },
        points: [
          {
            vi: "Nộp đơn được từ 3 tháng trước ngày hết hạn ghi trên thẻ. Nên nộp sớm, đừng để sát ngày.",
            ja: "カードに書いてある満了日の3か月前から申請できます。ぎりぎりにせず、早めに申請しましょう。",
          },
          {
            vi: "Nếu đã nộp đơn mà đến ngày hết hạn vẫn chưa có kết quả, bạn được ở tiếp cho đến khi có kết quả, tối đa 2 tháng sau ngày hết hạn. Điều này không áp dụng cho visa từ 30 ngày trở xuống.",
            ja: "申請したのに満了日までに結果が出ないときは、結果が出るまで日本にいられます。ただし満了日から最長2か月です。在留期間が30日以下の人は対象外です。",
          },
          {
            vi: "Lệ phí tăng từ tháng 10/2026, tùy thời hạn được cấp. Nộp ở quầy: 1 năm 33.000 yên, 3 năm 64.000 yên, 5 năm 75.000 yên. Nộp đơn qua mạng rẻ hơn. Vĩnh trú là 200.000 yên.",
            ja: "手数料は2026年10月から上がり、もらう在留期間で変わります。窓口では1年33,000円、3年64,000円、5年75,000円です。オンライン申請は少し安くなります。永住許可は200,000円です。",
          },
        ],
      },
      {
        title: { vi: "Đổi công ty hoặc nghỉ việc", ja: "転職・退職したとき" },
        points: [
          {
            vi: "Nhiều visa đi làm (kỹ sư/nhân văn, tay nghề, kỹ năng đặc định...) và du học phải báo cho Cục xuất nhập cảnh trong 14 ngày khi nghỉ, vào nơi mới, hoặc khi nơi đó đổi tên, đổi địa chỉ.",
            ja: "技術・人文知識・国際業務、技能、特定技能などの働く在留資格や留学の人は、やめたとき、新しいところに入ったとき、会社や学校の名前や住所が変わったときに、14日以内に入管へ届け出ます。",
          },
          {
            vi: "Chính bạn phải báo, không phải công ty. Nếu công việc mới khác loại với visa đang có, hãy hỏi cục xuất nhập cảnh trước khi vào làm.",
            ja: "届け出るのは会社ではなく本人です。新しい仕事が今の在留資格に合うかわからないときは、働き始める前に入管へ聞いてください。",
          },
        ],
      },
    ],
    phones: [immigrationPhone],
    sources: [
      immigrationAct,
      {
        name: {
          vi: "Tokyo: tờ hướng dẫn cho người nước ngoài (3/2026)",
          ja: "東京都: 外国人向けリーフレット（2026年3月）",
        },
        url: "https://www.tomin-anzen.metro.tokyo.lg.jp/documents/d/tomin-anzen/00_japanese_2026mar-pdf-1",
      },
      {
        name: { vi: "Đại học Tsukuba: gia hạn visa", ja: "筑波大学: 在留期間の更新" },
        url: "https://www.bgi.sec.tsukuba.ac.jp/support/dys/immig/",
      },
      {
        name: {
          vi: "Bảng lệ phí mới (Đại học Tokushima đăng lại)",
          ja: "新しい手数料の表（徳島大学が掲載）",
        },
        url: "https://www.isc.tokushima-u.ac.jp/app/wp-content/uploads/2026/09/754978b78887562c581f808d84e733d5.pdf",
      },
    ],
    more: [
      {
        name: {
          vi: "Cục xuất nhập cảnh: thông báo về lệ phí mới",
          ja: "出入国在留管理庁: 手数料の改定について",
        },
        url: "https://www.moj.go.jp/isa/01_00644.html",
      },
      {
        name: { vi: "Cục xuất nhập cảnh: gia hạn visa", ja: "出入国在留管理庁: 在留期間更新許可申請" },
        url: "https://www.moj.go.jp/isa/applications/procedures/16-3.html",
      },
    ],
  },
  {
    id: "address",
    topic: "papers",
    title: { vi: "Đăng ký địa chỉ và chuyển nhà", ja: "住所の届け出と引っ越し" },
    lead: {
      vi: "Mới đến Nhật hoặc chuyển nhà đều phải báo địa chỉ trong 14 ngày.",
      ja: "日本に来たときも引っ越したときも、14日以内に住所を届け出ます。",
    },
    sections: [
      {
        title: { vi: "Mới đến Nhật", ja: "日本に来たばかりのとき" },
        points: [
          {
            vi: "Trong 14 ngày kể từ khi có chỗ ở, mang thẻ cư trú đến tòa thị chính hoặc ủy ban quận để đăng ký địa chỉ. Chưa được phát thẻ ở sân bay thì mang hộ chiếu.",
            ja: "住むところが決まってから14日以内に、在留カードを持って市区町村の窓口で届け出ます。空港でカードをもらっていない人はパスポートを持っていきます。",
          },
          {
            vi: "Sau lần đăng ký đầu tiên, số My Number được gửi qua bưu điện về địa chỉ đó. Nhớ ghi tên mình ở hộp thư.",
            ja: "はじめて住民登録をすると、マイナンバーのお知らせが郵便で届きます。郵便受けに名前を出しておきましょう。",
          },
        ],
      },
      {
        title: { vi: "Chuyển nhà", ja: "引っ越すとき" },
        points: [
          {
            vi: "Sang thành phố khác: báo chuyển đi (転出届) ở nơi cũ trước khi chuyển, rồi báo chuyển đến (転入届) ở nơi mới trong 14 ngày sau khi chuyển.",
            ja: "ほかの市区町村へ: 引っ越す前に、今の役所に転出届を出します。引っ越してから14日以内に、新しい役所に転入届を出します。",
          },
          {
            vi: "Trong cùng thành phố: chỉ cần báo đổi địa chỉ (転居届) trong 14 ngày sau khi chuyển. Ở Yokohama, Saitama, Chiba..., chuyển sang quận khác vẫn là cùng thành phố.",
            ja: "同じ市区町村の中: 引っ越してから14日以内に転居届を出します。",
          },
          {
            vi: "Mang thẻ cư trú của tất cả người trong nhà cùng chuyển. Ai có thẻ My Number thì mang theo luôn.",
            ja: "いっしょに引っ越す家族全員の在留カードを持っていきます。マイナンバーカードがある人はそれも持っていきます。",
          },
          {
            vi: "Bình thường có thẻ My Number thì báo chuyển đi qua mạng được. Nhưng đến ngày 1/1/2027, nộp đơn qua Mynaportal đang tạm ngừng. Hãy ra quầy hoặc gửi bưu điện.",
            ja: "ふだんはマイナンバーカードがあれば転出届をネットで出せます。ただし2027年1月1日現在、マイナポータルの電子申請は止まっています。窓口か郵送で手続きしてください。",
          },
        ],
      },
    ],
    sources: [
      residentAct,
      {
        name: { vi: "Bộ Nội vụ: đăng ký cư trú của người nước ngoài", ja: "総務省: 外国人住民の届出" },
        url: "https://www.soumu.go.jp/main_sosiki/jichi_gyousei/c-gyousei/zairyu/move-in_move-out.html",
      },
      {
        name: { vi: "Thành phố Saitama: thủ tục chuyển nhà", ja: "さいたま市: 引っ越しの届出" },
        url: "https://www.city.saitama.lg.jp/007/004/001/p001393.html",
      },
      {
        name: { vi: "Digital Agency: Mynaportal tạm ngừng", ja: "デジタル庁: マイナポータルの一部機能停止" },
        url: "https://www.digital.go.jp/press/20261228_01",
      },
    ],
  },
  {
    id: "baby",
    topic: "papers",
    title: { vi: "Sinh con ở Nhật", ja: "日本で子どもが生まれるとき" },
    lead: {
      vi: "Khai sinh 14 ngày, xin visa cho bé 30 ngày, trợ cấp trẻ em 15 ngày.",
      ja: "出生届は14日、赤ちゃんの在留資格は30日、児童手当は15日以内。",
    },
    sections: [
      {
        title: { vi: "Khi có thai", ja: "妊娠したら" },
        points: [
          {
            vi: "Báo sớm cho tòa thị chính để nhận sổ mẹ con (母子健康手帳). Có bản 10 ngôn ngữ, gồm tiếng Việt.",
            ja: "早めに市区町村へ届け出て、母子健康手帳をもらいます。ベトナム語など10言語の手帳があります。",
          },
          {
            vi: "Người có bảo hiểm y tế công được trợ cấp sinh con (出産育児一時金), nguyên tắc là 500.000 yên mỗi bé. Hỏi bệnh viện xem có trừ thẳng vào viện phí được không.",
            ja: "公的な健康保険に入っている人は、出産育児一時金を受け取れます。原則、子ども1人につき50万円です。病院の支払いに直接あてられるか、病院に聞きましょう。",
          },
        ],
      },
      {
        title: { vi: "Sau khi sinh", ja: "生まれたら" },
        points: [
          {
            vi: "Khai sinh (出生届) trong 14 ngày ở tòa thị chính, kèm giấy chứng sinh của bệnh viện.",
            ja: "14日以内に、病院の出生証明書をつけて市区町村に出生届を出します。",
          },
          {
            vi: "Bé không có quốc tịch Nhật: xin tư cách lưu trú ở cục xuất nhập cảnh trong 30 ngày sau sinh. Không có tư cách thì bé chỉ được ở Nhật đến 60 ngày.",
            ja: "日本国籍がない赤ちゃんは、生まれてから30日以内に入管で在留資格の取得を申請します。在留資格なしで日本にいられるのは60日までです。",
          },
          {
            vi: "Xin trợ cấp trẻ em (児童手当) ở nơi đang sống trong 15 ngày, tính từ ngày sau ngày sinh. Nộp trễ có thể mất tiền của những tháng trễ.",
            ja: "児童手当は、生まれた日の次の日から15日以内に、住んでいる市区町村に申請します。遅れると、その月の分をもらえないことがあります。",
          },
          {
            vi: "Mức trợ cấp mỗi tháng: dưới 3 tuổi 15.000 yên, từ 3 tuổi đến hết tuổi cấp ba 10.000 yên. Từ con thứ ba là 30.000 yên.",
            ja: "児童手当の月額は、3歳未満が15,000円、3歳から高校生の年代までが10,000円です。第3子からは30,000円です。",
          },
          {
            vi: "Liên hệ đại sứ quán nước mình để khai sinh và làm hộ chiếu cho bé. Thêm bé vào bảo hiểm y tế của gia đình.",
            ja: "自分の国の大使館にも、出生の届け出とパスポートについて聞いてください。赤ちゃんを家族の健康保険に入れる手続きもします。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Luật hộ tịch (tiếng Nhật)", ja: "戸籍法" },
        url: "https://laws.e-gov.go.jp/law/322AC0000000224",
      },
      immigrationAct,
      {
        name: { vi: "Cơ quan Trẻ em: trợ cấp trẻ em", ja: "こども家庭庁: 児童手当" },
        url: "https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai/",
      },
      {
        name: { vi: "Bộ Y tế: trợ cấp sinh con", ja: "厚生労働省: 出産育児一時金" },
        url: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/shussan/index.html",
      },
      {
        name: { vi: "Sổ mẹ con nhiều ngôn ngữ", ja: "多言語の母子健康手帳" },
        url: "https://mchbook.cfa.go.jp/category03/index.php",
      },
    ],
  },
  {
    id: "leaving-japan",
    topic: "papers",
    title: { vi: "Về nước hẳn", ja: "日本を離れて帰国するとき" },
    lead: {
      vi: "Báo chuyển đi, trả thẻ, thuế, và lấy lại một phần tiền lương hưu.",
      ja: "転出届、カードの返却、税金、年金の脱退一時金。",
    },
    sections: [
      {
        title: { vi: "Trước khi đi", ja: "出発の前" },
        points: [
          {
            vi: "Báo chuyển đi (転出届) ở tòa thị chính. Chuyển ra nước ngoài thì không làm qua mạng được.",
            ja: "市区町村に転出届を出します。海外への転出はネットではできません。",
          },
          {
            vi: "Trả thẻ My Number ở quầy khi báo chuyển đi.",
            ja: "マイナンバーカードは、転出の手続きのときに窓口で返します。",
          },
          {
            vi: "Nếu còn thuế phải nộp hoặc phải khai thuế sau khi đi, chọn người đại diện nộp thuế (納税管理人) ở Nhật và báo sở thuế trước ngày xuất cảnh. Thuế cư trú thì hỏi tòa thị chính.",
            ja: "出国後に税金の申告や支払いが残る人は、日本にいる納税管理人を決めて、出国の日までに税務署へ届け出ます。住民税のことは市区町村に聞いてください。",
          },
          {
            vi: "Đóng tài khoản ngân hàng. Bán hoặc cho người khác tài khoản là phạm tội.",
            ja: "銀行口座を解約します。口座を売ったり人にあげたりすると犯罪になります。",
          },
        ],
      },
      {
        title: { vi: "Ở sân bay", ja: "空港で" },
        points: [
          {
            vi: "Không định quay lại với visa cũ thì trả thẻ cư trú khi xuất cảnh.",
            ja: "今の在留資格で戻る予定がない人は、出国のときに在留カードを返します。",
          },
        ],
      },
      {
        title: { vi: "Tiền lương hưu rút một lần", ja: "年金の脱退一時金" },
        points: [
          {
            vi: "Người không có quốc tịch Nhật, đã đóng từ 6 tháng trở lên và tổng thời gian tính lương hưu dưới 10 năm, có thể xin nhận một lần (脱退一時金).",
            ja: "日本国籍がなく、保険料を6か月以上納め、年金の資格期間が10年未満の人は、脱退一時金を請求できます。",
          },
          {
            vi: "Nộp đơn trong 2 năm kể từ khi không còn địa chỉ ở Nhật. Số tiền chỉ tính tối đa 60 tháng (5 năm).",
            ja: "日本に住所がなくなってから2年以内に請求します。計算に入るのは最長60か月（5年）分です。",
          },
          {
            vi: "Nhận rồi thì toàn bộ thời gian đã đóng trước đó bị xóa. Nếu có thể quay lại Nhật làm việc lâu dài, hãy cân nhắc kỹ.",
            ja: "受け取ると、それまでの加入期間がすべてなくなります。また日本で長く働くかもしれない人は、よく考えてください。",
          },
          {
            vi: "Phần của lương hưu công ty (厚生年金) bị trừ thuế 20,42%. Có thể xin hoàn thuế qua người đại diện nộp thuế.",
            ja: "厚生年金の脱退一時金からは20.42%の税金が引かれます。納税管理人を通して還付を受けられることがあります。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Cơ quan Lương hưu: 脱退一時金 (Anh, Nhật)", ja: "日本年金機構: 脱退一時金" },
        url: "https://www.nenkin.go.jp/international/english/japanese-system/benefit/payment.files/A.pdf",
      },
      {
        name: { vi: "Bộ Nội vụ: cư dân nước ngoài", ja: "総務省: 外国人住民の手続き" },
        url: "https://www.soumu.go.jp/main_sosiki/jichi_gyousei/c-gyousei/zairyu/index.html",
      },
      {
        name: { vi: "Sở thuế: người đại diện nộp thuế", ja: "国税庁: 納税管理人の届出" },
        url: "https://www.nta.go.jp/taxes/tetsuzuki/shinsei/annai/shinkoku/annai/07.htm",
      },
      {
        name: { vi: "Thành phố Chiba: thẻ My Number khi ra nước ngoài", ja: "千葉市: 国外転出とマイナンバーカード" },
        url: "https://www.city.chiba.jp/shimin/shimin/kusei/kojinnbanngoukaigaikeizoku.html",
      },
      immigrationAct,
    ],
  },
];
