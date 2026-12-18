# SheetBuddy 🧹📊

**Công cụ dọn dẹp dữ liệu Excel & CSV nhanh gọn, an toàn ngay trên trình duyệt — không cần cài đặt, không tải dữ liệu lên mạng.**

Bạn thường xuyên đau đầu vì file Excel/CSV tải từ hệ thống về bị dư khoảng trắng, dính dòng trống, mất số `0` đầu số điện thoại, lỗi font tiếng Việt khi mở bằng Excel, hay dữ liệu trùng lặp? **SheetBuddy** sinh ra để giúp bạn xử lý những việc đó chỉ trong vài cú nhấp chuột — kể cả khi bạn không rành về kỹ thuật!

👉 **Trải nghiệm ngay trên trình duyệt tại đây:** https://pix2712.github.io/SheetBuddy/

---

## 📖 Cách sử dụng (Chỉ 4 bước đơn giản)

1. **Mở công cụ:** Truy cập vào [SheetBuddy](https://pix2712.github.io/SheetBuddy/) (nếu muốn dùng giao diện Tiếng Việt, bạn nhấn nút **VI** ở góc trên bên phải).
2. **Đưa dữ liệu vào:** Kéo thả file `.csv`, `.tsv` hoặc `.xlsx` của bạn vào khung trên màn hình (hoặc nhấn **"Thử dữ liệu mẫu"** để bấm thử trước cho quen tay).
3. **Chọn cách làm sạch:**
   - Bật/tắt các nút ở mục **1. Làm sạch nhanh (Toàn bộ)** để xử lý chung cho cả bảng.
   - Chọn một cột ở mục **2. Sửa một cột** (hoặc nhấn thẳng vào tên cột trong bảng xem trước) để xóa trùng lặp, chuẩn hóa số điện thoại, ngày tháng, đổi chữ hoa/thường, tách cột, tìm & thay thế...
4. **Kiểm tra & Tải về:** Xem các ô được tô màu thay đổi trong bảng xem trước, sau đó nhấn nút **Tải xuống** màu xanh lá và chọn định dạng bạn muốn (khuyên dùng **CSV chuẩn Excel** hoặc **Excel (.xlsx)**).

---

## ✨ SheetBuddy có thể làm gì?

Chỉ cần kéo thả file `.csv`, `.tsv` hoặc `.xlsx` (Excel) vào trình duyệt (hoặc bấm **"Thử dữ liệu mẫu"** để trải nghiệm trước), bạn có thể:

- **Làm sạch nhanh toàn bộ bảng tính:**
  - Tự động xóa khoảng trắng thừa ở đầu/cuối mỗi ô.
  - Xóa nhanh các dòng trống hoàn toàn.
  - Chuẩn hóa tên cột sang dạng không dấu, nối bằng gạch dưới (ví dụ: `full_name`) nếu cần đưa vào hệ thống khác.
- **Chỉnh sửa thông minh theo từng cột:**
  - **Xóa dòng trùng lặp** trong cột đã chọn.
  - **Chuẩn hóa số điện thoại** và **định dạng ngày tháng**.
  - **Đổi kiểu chữ** hàng loạt: `Viết Hoa Chữ Đầu`, `chữ thường`, `CHỮ IN HOA`.
  - **Tách cột** theo ký tự phân cách (dấu phẩy, dấu cách, gạch ngang...).
  - **Tìm & Thay thế** nhanh chóng hoặc **Xóa cột** không cần thiết.
- **Xem trước & Đối chiếu trực quan:**
  - Tô màu nổi bật những ô vừa được chỉnh sửa, có chế độ **"Chỉ hiện các dòng đã sửa"** để bạn kiểm tra lại dễ dàng.
  - Thống kê rõ ràng: tổng số dòng ban đầu, số dòng đã xóa, số ô đã sửa.
  - Bật/tắt từng bước chỉnh sửa bất kỳ lúc nào mà **không làm hỏng dữ liệu gốc**.
- **Xuất file sạch sẽ, chuẩn chỉnh:**
  - Tải về dưới dạng **CSV chuẩn Excel** (không lỗi font tiếng Việt), **Excel (`.xlsx`)**, **CSV tiêu chuẩn**, **JSON**, hoặc **Báo cáo thay đổi (`.md`)**.

---

## 🌟 Ưu điểm nổi bật

- 🔒 **Riêng tư tuyệt đối (100% Local):** Mọi thao tác đọc, chỉnh sửa và xuất file đều diễn ra ngay trên máy tính của bạn (bên trong tab trình duyệt). Dữ liệu của bạn **không bao giờ** được gửi lên máy chủ hay lưu trữ ở bất kỳ đâu — cực kỳ an toàn cho dữ liệu khách hàng, bảng lương hay tài liệu nội bộ.
- 🛡️ **Thân thiện & An toàn với Excel:** Tự động xử lý bảng mã UTF-8 BOM để mở tiếng Việt trên Excel không bị lỗi font, giữ nguyên số `0` ở đầu (như số điện thoại, mã bưu điện), và tự động vô hiệu hóa các ô bắt đầu bằng `=`, `+`, `-`, `@` để tránh Excel hiểu nhầm thành công thức.
- ↩️ **Không phá hỏng dữ liệu gốc:** Bạn có thể thử nghiệm thoải mái các quy tắc làm sạch, xem trước kết quả thay đổi từng ô và gỡ bỏ bất kỳ quy tắc nào nếu chưa ưng ý.
- 🌐 **Dễ dùng, hỗ trợ Tiếng Việt:** Giao diện trực quan 1-2-3, hỗ trợ chuyển đổi linh hoạt giữa Tiếng Việt và Tiếng Anh.

---

## ⚠️ Giới hạn hiện tại (Known Issues)

Vì SheetBuddy hoạt động hoàn toàn trên bộ nhớ trình duyệt để đảm bảo quyền riêng tư, hiện tại công cụ có một số giới hạn sau:

- **Giới hạn dung lượng file:**
  - **Dưới 30 MB:** Hoạt động mượt mà, phản hồi tức thì.
  - **Từ 30 MB đến 50 MB:** Trình duyệt có thể hiển thị cảnh báo và thao tác xem trước sẽ hơi chậm một chút.
  - **Trên 50 MB:** Hệ thống tạm chặn để tránh làm treo hoặc sập tab trình duyệt của bạn (bạn có thể chia nhỏ file trước khi tải lên nhé).
- **Định dạng file hỗ trợ:** Hiện hỗ trợ tốt `.csv`, `.tsv` và `.xlsx` (chưa hỗ trợ định dạng Excel đời cũ `.xls`).
- **Dữ liệu đặc thù:** Một số tính năng chuẩn hóa tự động (như ngày tháng, số điện thoại) được tối ưu cho các định dạng phổ biến, nên đôi khi có thể chưa nhận diện hết các kiểu dữ liệu quá đặc biệt.

---

## 💬 Góp ý & Báo lỗi (Feedback)

SheetBuddy vẫn đang trong quá trình hoàn thiện mỗi ngày! Nếu bạn gặp lỗi trong quá trình sử dụng, thấy dữ liệu của mình chưa được xử lý đúng như mong đợi, hoặc có ý tưởng giúp công cụ dễ dùng hơn — **đừng ngần ngại chia sẻ với mình nhé!**

Mọi góp ý của bạn (dù là nhỏ nhất) đều rất quý giá để SheetBuddy tốt hơn:
- 🐛 **Báo lỗi / Góp ý tính năng:** Bạn có thể tạo một **Issue** mới trên GitHub repository này (chỉ cần mô tả ngắn gọn bạn gặp vấn đề gì, hoặc chụp ảnh màn hình nếu có).
- 💡 **Đề xuất cải tiến:** Nếu bạn muốn thêm tính năng làm sạch nào mới phục vụ công việc hàng ngày, cứ nhắn để mình xem xét bổ sung nha!

Cảm ơn bạn rất nhiều vì đã dùng thử và đồng hành cùng SheetBuddy! ❤️

---

<details>
<summary>🛠️ Dành cho lập trình viên (Chạy dự án trên máy cá nhân & Kiểm thử)</summary>

SheetBuddy sử dụng ES Modules thuần, không cần bước build. Bạn có thể chạy trực tiếp bằng bất kỳ static HTTP server nào:

```bash
# Sử dụng Python
python -m http.server 8080

# Hoặc sử dụng Node.js
npx serve .
```

Sau đó mở trình duyệt tại `http://localhost:8080`.

**Chạy bộ kiểm thử (Node.js v20+):**
```bash
node test-fixtures/run-tests.js
```

</details>

## 📄 Giấy phép

MIT — xem chi tiết tại [LICENSE](./LICENSE).
