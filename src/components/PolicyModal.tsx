import { X } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';

const POLICY_COPY = {
  privacy: {
    title: 'Chính Sách Bảo Mật Thông Tin',
    paragraphs: [
      'Tiệm Bánh CACAO tôn trọng tuyệt đối sự riêng tư của quý khách. Mọi thông tin số điện thoại, địa chỉ giao hàng, ngày sinh nhật và lời chúc đều chỉ được sử dụng để chuẩn bị bánh và giao hàng chính xác.',
      'Chúng tôi cam kết không chia sẻ dữ liệu khách hàng cho bất kỳ bên thứ ba nào.',
    ],
  },
  terms: {
    title: 'Quy Định Đặt Bánh & Hủy Đơn',
    paragraphs: [
      'Đối với các dòng Bánh Kem, Tiramisu, Mousse có sẵn trong thực đơn: vui lòng đặt trước tối thiểu 4–6 tiếng. Đối với Bánh Tạo Hình Fondant 2–3 tầng hoặc thiết kế riêng: vui lòng đặt trước 1–2 ngày để tiệm chuẩn bị tạo hình tỉ mỉ nhất.',
      'Bánh mỳ nướng tươi, Su Kem và Pizza Handmade được nướng mới mỗi sáng — quý khách có thể đặt giao trong ngày hoặc đặt trước qua Hotline 0975 756 413.',
    ],
  },
  delivery: {
    title: 'Giao Hàng Lạnh & Hướng Dẫn Bảo Quản',
    paragraphs: [
      'Bánh kem và bánh mousse được đóng hộp cố định, giữ lạnh cẩn thận khi giao tận tay khách hàng. Miễn phí giao hàng nội thành cho đơn từ 500.000đ.',
      'Bảo quản bánh kem, mousse và su kem ở ngăn mát tủ lạnh (2–6°C) và ngon nhất khi dùng trong vòng 48 giờ. Pizza handmade bảo quản ngăn mát 3 ngày hoặc ngăn đông 2 tuần, nướng lại 6–8 phút bằng nồi chiên không dầu ở 180°C.',
    ],
  },
};

export function PolicyModal() {
  const { activePolicy, setActivePolicy } = useAtelier();
  if (!activePolicy) return null;

  const content = POLICY_COPY[activePolicy];

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
        onClick={() => setActivePolicy(null)}
      />
      <div className="relative w-full max-w-lg border border-white/12 bg-[#090B14] p-7 text-[#F7F3EC] shadow-2xl sm:p-9">
        <button
          type="button"
          onClick={() => setActivePolicy(null)}
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/70 hover:border-[#C8A464] hover:text-white cursor-pointer"
          aria-label="Đóng chính sách"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[10px] tracking-[0.22em] text-[#C8A464] uppercase">
          Chính Sách Tiệm Bánh CACAO
        </p>
        <h3 className="mt-2 font-[var(--font-serif)] text-3xl font-normal">
          {content.title}
        </h3>
        <div className="mt-5 space-y-4 text-sm leading-relaxed text-white/75">
          {content.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setActivePolicy(null)}
          className="mt-7 border border-[#C8A464]/50 px-6 py-2.5 text-[10px] tracking-[0.18em] text-[#E6CFA3] uppercase hover:bg-[#C8A464] hover:text-[#060811] cursor-pointer"
        >
          Đã Hiểu
        </button>
      </div>
    </div>
  );
}
