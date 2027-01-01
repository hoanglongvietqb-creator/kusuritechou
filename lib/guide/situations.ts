import type { Situation, Text } from "@/lib/guide/types";

const in14Days = (vi: string, ja: string): Text => ({
  vi: `Trong 14 ngày ${vi}`,
  ja: `${ja}14日以内`,
});

export const SITUATIONS: Situation[] = [
  {
    id: "arrive",
    title: { vi: "Mới đến Nhật", ja: "日本に来たばかり" },
    lead: { vi: "Những việc trong tháng đầu tiên", ja: "はじめの1か月にすること" },
    todos: [
      {
        id: "arrive-address",
        title: { vi: "Đăng ký địa chỉ ở tòa thị chính", ja: "市区町村で住所を届け出る" },
        due: in14Days("sau khi có chỗ ở", "住む所が決まってから"),
        article: "address",
      },
      {
        id: "arrive-insurance",
        title: {
          vi: "Vào bảo hiểm y tế quốc dân, nếu công ty không lo",
          ja: "会社の保険に入らない人は国民健康保険に入る",
        },
        due: in14Days("sau khi đến Nhật", "来日してから"),
        article: "health-insurance",
      },
      {
        id: "arrive-pension",
        title: {
          vi: "Hỏi về lương hưu quốc dân, nếu từ 20 tuổi và công ty không lo",
          ja: "20歳以上で会社の年金に入らない人は国民年金の手続きをする",
        },
        article: "pension",
      },
      {
        id: "arrive-phone-bank",
        title: { vi: "Mở tài khoản ngân hàng và đăng ký điện thoại", ja: "銀行口座と携帯電話を用意する" },
        article: "bank",
      },
      {
        id: "arrive-garbage",
        title: { vi: "Xem lịch đổ rác và nhập vào app", ja: "ごみの収集日を調べてアプリに入れる" },
        article: "garbage",
      },
      {
        id: "arrive-shelter",
        title: { vi: "Tìm nơi lánh nạn gần nhà, mua nước dự trữ", ja: "近くの避難場所を調べ、水を買っておく" },
        article: "earthquake",
      },
    ],
  },
  {
    id: "move",
    title: { vi: "Chuyển nhà", ja: "引っ越す" },
    lead: { vi: "Từ lúc báo trả nhà đến khi đổi xong địa chỉ", ja: "退去の連絡から住所変更まで" },
    todos: [
      {
        id: "move-notice",
        title: { vi: "Báo trả nhà cho chủ nhà hoặc công ty quản lý", ja: "大家さんか管理会社に退去を知らせる" },
        due: {
          vi: "Thường trước 1 đến 2 tháng, xem hợp đồng",
          ja: "ふつう1〜2か月前（契約書を確認）",
        },
        article: "renting",
      },
      {
        id: "move-bulky",
        title: { vi: "Đặt lịch bỏ đồ lớn và đồ điện", ja: "粗大ごみと家電の引き取りを予約する" },
        article: "garbage",
      },
      {
        id: "move-out",
        title: { vi: "Sang thành phố khác: báo chuyển đi (転出届)", ja: "ほかの市区町村へ移る人は転出届を出す" },
        due: { vi: "Trước khi chuyển", ja: "引っ越す前" },
        article: "address",
      },
      {
        id: "move-utilities",
        title: { vi: "Báo điện, gas, nước, internet", ja: "電気、ガス、水道、ネットに連絡する" },
      },
      {
        id: "move-in",
        title: {
          vi: "Báo địa chỉ mới (転入届 hoặc 転居届), mang thẻ cư trú",
          ja: "在留カードを持って転入届か転居届を出す",
        },
        due: in14Days("sau khi chuyển", "引っ越してから"),
        article: "address",
      },
      {
        id: "move-insurance",
        title: {
          vi: "Ở quầy, hỏi luôn về bảo hiểm y tế quốc dân và trợ cấp trẻ em nếu có",
          ja: "窓口で国民健康保険と児童手当の手続きも聞く",
        },
      },
      {
        id: "move-others",
        title: {
          vi: "Đổi địa chỉ ở ngân hàng, công ty, điện thoại, bằng lái xe",
          ja: "銀行、会社、携帯電話、運転免許の住所を変える",
        },
      },
    ],
  },
  {
    id: "baby",
    title: { vi: "Sinh con", ja: "子どもが生まれる" },
    lead: { vi: "Từ khi có thai đến giấy tờ cho bé", ja: "妊娠から赤ちゃんの手続きまで" },
    todos: [
      {
        id: "baby-handbook",
        title: { vi: "Báo có thai, nhận sổ mẹ con", ja: "妊娠を届け出て母子健康手帳をもらう" },
        article: "baby",
      },
      {
        id: "baby-lump-sum",
        title: { vi: "Hỏi bệnh viện về trợ cấp sinh con 500.000 yên", ja: "出産育児一時金（50万円）のことを病院に聞く" },
        article: "baby",
      },
      {
        id: "baby-birth",
        title: { vi: "Khai sinh ở tòa thị chính", ja: "出生届を出す" },
        due: in14Days("sau khi sinh", "生まれてから"),
        article: "baby",
      },
      {
        id: "baby-allowance",
        title: { vi: "Xin trợ cấp trẻ em", ja: "児童手当を申請する" },
        due: { vi: "Trong 15 ngày, tính từ ngày sau ngày sinh", ja: "生まれた日の次の日から15日以内" },
        article: "baby",
      },
      {
        id: "baby-insurance",
        title: { vi: "Thêm bé vào bảo hiểm y tế", ja: "赤ちゃんを健康保険に入れる" },
        article: "health-insurance",
      },
      {
        id: "baby-status",
        title: {
          vi: "Xin tư cách lưu trú cho bé, nếu bé không có quốc tịch Nhật",
          ja: "日本国籍がない赤ちゃんの在留資格を申請する",
        },
        due: { vi: "Trong 30 ngày sau khi sinh", ja: "生まれてから30日以内" },
        article: "baby",
      },
      {
        id: "baby-embassy",
        title: { vi: "Làm giấy tờ cho bé ở đại sứ quán nước mình", ja: "自分の国の大使館で赤ちゃんの手続きをする" },
      },
    ],
  },
  {
    id: "job",
    title: { vi: "Nghỉ việc, đổi công ty", ja: "仕事をやめる、変える" },
    lead: { vi: "Visa, bảo hiểm, lương hưu, trợ cấp", ja: "在留、保険、年金、給付" },
    todos: [
      {
        id: "job-papers",
        title: {
          vi: "Xin công ty cũ giấy nghỉ việc (離職票) và phiếu thuế (源泉徴収票)",
          ja: "前の会社から離職票と源泉徴収票をもらう",
        },
        article: "job-loss",
      },
      {
        id: "job-left",
        title: {
          vi: "Báo Cục xuất nhập cảnh là đã nghỉ, nếu visa của bạn phải báo",
          ja: "届け出が必要な在留資格の人は、やめたことを入管に届け出る",
        },
        due: in14Days("sau khi nghỉ", "やめてから"),
        article: "residence-card",
      },
      {
        id: "job-insurance",
        title: {
          vi: "Chưa có công ty mới: đổi sang bảo hiểm và lương hưu quốc dân",
          ja: "次の会社がまだの人は国民健康保険と国民年金に切り替える",
        },
        due: in14Days("sau khi nghỉ", "やめてから"),
        article: "health-insurance",
      },
      {
        id: "job-hello-work",
        title: { vi: "Đến Hello Work xin trợ cấp và tìm việc", ja: "ハローワークで給付と仕事探しの手続きをする" },
        due: { vi: "Càng sớm càng tốt, thường chỉ nhận được trong 1 năm", ja: "早めに（原則1年以内）" },
        article: "job-loss",
      },
      {
        id: "job-new",
        title: { vi: "Vào công ty mới: báo Cục xuất nhập cảnh lần nữa", ja: "新しい会社に入ったことを入管に届け出る" },
        due: in14Days("sau khi vào làm", "入ってから"),
        article: "residence-card",
      },
      {
        id: "job-bank",
        title: { vi: "Báo ngân hàng nơi làm việc mới", ja: "銀行に新しい仕事先を知らせる" },
        article: "bank",
      },
    ],
  },
  {
    id: "renew",
    title: { vi: "Sắp hết hạn visa", ja: "在留期限が近い" },
    lead: { vi: "Nộp được từ 3 tháng trước", ja: "3か月前から申請できます" },
    todos: [
      {
        id: "renew-date",
        title: { vi: "Xem ngày hết hạn trên thẻ cư trú và đặt nhắc", ja: "在留カードの満了日を見て登録する" },
        due: { vi: "Ngày ghi trên thẻ", ja: "カードに書いてある日" },
        article: "residence-card",
      },
      {
        id: "renew-tax",
        title: { vi: "Kiểm tra đã nộp đủ thuế, bảo hiểm, lương hưu", ja: "税金、保険、年金の払い忘れがないか見る" },
        article: "tax",
      },
      {
        id: "renew-company",
        title: { vi: "Xin giấy tờ của công ty hoặc trường", ja: "会社や学校に書類を頼む" },
      },
      {
        id: "renew-apply",
        title: { vi: "Nộp đơn ở cục xuất nhập cảnh hoặc qua mạng", ja: "入管の窓口かオンラインで申請する" },
        due: { vi: "Trước ngày hết hạn", ja: "満了日まで" },
        article: "residence-card",
      },
      {
        id: "renew-bank",
        title: { vi: "Có thẻ mới: đưa cho ngân hàng và công ty xem", ja: "新しいカードを銀行と会社に見せる" },
        article: "bank",
      },
    ],
  },
  {
    id: "leave",
    title: { vi: "Về nước hẳn", ja: "帰国する" },
    lead: { vi: "Giấy tờ, tiền và nhà trước khi bay", ja: "出発前の手続き、お金、部屋" },
    todos: [
      {
        id: "leave-notice",
        title: { vi: "Báo trả nhà", ja: "部屋の退去を知らせる" },
        due: {
          vi: "Thường trước 1 đến 2 tháng, xem hợp đồng",
          ja: "ふつう1〜2か月前（契約書を確認）",
        },
        article: "renting",
      },
      {
        id: "leave-tax",
        title: {
          vi: "Hỏi thuế còn phải nộp, chọn người đại diện nộp thuế",
          ja: "残りの税金を聞き、納税管理人を決める",
        },
        due: { vi: "Trước ngày xuất cảnh", ja: "出国の日まで" },
        article: "leaving-japan",
      },
      {
        id: "leave-out",
        title: { vi: "Báo chuyển đi nước ngoài, trả thẻ My Number", ja: "海外への転出届を出し、マイナンバーカードを返す" },
        due: { vi: "Trước khi đi", ja: "出発の前" },
        article: "leaving-japan",
      },
      {
        id: "leave-close",
        title: { vi: "Hủy điện thoại, internet, điện, gas, nước", ja: "携帯電話、ネット、電気、ガス、水道を解約する" },
      },
      {
        id: "leave-bank",
        title: { vi: "Đóng tài khoản ngân hàng", ja: "銀行口座を解約する" },
        article: "bank",
      },
      {
        id: "leave-card",
        title: { vi: "Trả thẻ cư trú ở sân bay", ja: "空港で在留カードを返す" },
        article: "leaving-japan",
      },
      {
        id: "leave-pension",
        title: { vi: "Xin lại tiền lương hưu (脱退一時金)", ja: "年金の脱退一時金を請求する" },
        due: { vi: "Trong 2 năm sau khi rời Nhật", ja: "日本に住所がなくなってから2年以内" },
        article: "leaving-japan",
      },
    ],
  },
];

export const TODO_IDS = new Set(SITUATIONS.flatMap((s) => s.todos.map((t) => t.id)));
