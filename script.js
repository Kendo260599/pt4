// Lắng nghe sự kiện khi người dùng click vào nút "Xem Kết Quả Phong Thủy"
document.getElementById('btn-analyze').addEventListener('click', function() {
    // 1. Lấy và kiểm tra dữ liệu đầu vào
    const namSinh = parseInt(document.getElementById('nam-sinh').value);
    const gioiTinh = document.getElementById('gioi-tinh').value;
    const huongNha = document.getElementById('huong-nha').value;
    const resultDiv = document.getElementById('result-content');

    if (!namSinh || namSinh < 1900 || namSinh > 2099) {
        resultDiv.innerHTML = '<p class="placeholder" style="color: #c0392b;">Vui lòng nhập năm sinh hợp lệ (từ 1900 đến 2099).</p>';
        return;
    }

    // 2. Thực hiện các phép tính toán phong thủy
    const menhQuai = tinhMenhQuai(namSinh, gioiTinh);
    const { nhomTrach, cacHuong } = phanTichHuong(menhQuai);
    const phanTichHuongHienTai = cacHuong[huongNha];

    // 3. Tạo chuỗi HTML để hiển thị kết quả
    let htmlResult = `
        <p>Gia chủ sinh năm <strong>${namSinh}</strong>, giới tính <strong>${gioiTinh === 'nam' ? 'Nam' : 'Nữ'}</strong> có Cung Mệnh (Mệnh Quái) là: <strong style="color: #2980b9;">${menhQuai}</strong>.</p>
        <p>Gia chủ thuộc nhóm: <strong>${nhomTrach}</strong>.</p>
        <hr>
        <h4>Phân Tích Hướng Nhà: ${huongNha}</h4>
        <p>
            Hướng <strong>${huongNha}</strong> thuộc cung 
            <span class="highlight ${phanTichHuongHienTai.loai}">
                ${phanTichHuongHienTai.ten}
            </span>.
        </p>
        <p><em><strong>Ý nghĩa:</strong> ${phanTichHuongHienTai.yNghia}</em></p>
        <br>
        <h4>Các Hướng Tốt & Xấu Khác Cho Gia Chủ:</h4>
        <ul>
    `;

    // Sắp xếp các hướng để hiển thị theo thứ tự tốt -> xấu
    const sapXepHuong = Object.entries(cacHuong).sort(([, a], [, b]) => {
        if (a.loai === 'good' && b.loai === 'bad') return -1;
        if (a.loai === 'bad' && b.loai === 'good') return 1;
        return 0;
    });

    for (const [huong, chiTiet] of sapXepHuong) {
        htmlResult += `
            <li>
                <strong>${huong}:</strong> 
                <span class="highlight ${chiTiet.loai}">${chiTiet.ten}</span>
            </li>
        `;
    }

    htmlResult += `</ul>`;

    // 4. Đưa kết quả vào trang web
    resultDiv.innerHTML = htmlResult;
});


/**
 * Hàm tính Cung Mệnh (Mệnh Quái) theo Bát Trạch
 * @param {number} namSinh - Năm sinh dương lịch
 * @param {string} gioiTinh - 'nam' hoặc 'nu'
 * @returns {string} - Tên Cung Mệnh (Càn, Khảm, Cấn, Chấn, Tốn, Ly, Khôn, Đoài)
 */
function tinhMenhQuai(namSinh, gioiTinh) {
    const tongSo = String(namSinh).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    let soDu = tongSo % 9;
    if (soDu === 0) soDu = 9;

    const Cung = ["Khảm", "Ly", "Cấn", "Đoài", "Càn", "Khôn", "Tốn", "Chấn"];

    if (gioiTinh === 'nam') {
        const soHangCung = (11 - soDu) % 9;
        return soHangCung === 5 ? "Khôn" : Cung[soHangCung - 1];
    } else { // Giới tính nữ
        const soHangCung = (soDu + 4) % 9;
        return soHangCung === 5 ? "Cấn" : Cung[soHangCung - 1];
    }
}


/**
 * Phân tích các hướng tốt/xấu dựa trên Cung Mệnh
 * @param {string} menhQuai - Tên Cung Mệnh
 * @returns {object} - Gồm nhóm trạch và chi tiết 8 hướng
 */
function phanTichHuong(menhQuai) {
    const Cung = {
        "Sinh Khí": { ten: "Sinh Khí", yNghia: "Tốt nhất - Thu hút tài lộc, danh vọng, thăng quan phát tài.", loai: "good" },
        "Thiên Y": { ten: "Thiên Y", yNghia: "Tốt - Cải thiện sức khỏe, trường thọ.", loai: "good" },
        "Diên Niên": { ten: "Diên Niên", yNghia: "Tốt - Củng cố các mối quan hệ trong gia đình, tình yêu.", loai: "good" },
        "Phục Vị": { ten: "Phục Vị", yNghia: "Tốt - Củng cố sức mạnh tinh thần, mang lại tiến bộ bản thân, may mắn trong thi cử.", loai: "good" },
        "Tuyệt Mệnh": { ten: "Tuyệt Mệnh", yNghia: "Xấu nhất - Phá sản, bệnh tật chết người.", loai: "bad" },
        "Ngũ Quỷ": { ten: "Ngũ Quỷ", yNghia: "Xấu - Mất nguồn thu nhập, mất việc làm, cãi lộn.", loai: "bad" },
        "Lục Sát": { ten: "Lục Sát", yNghia: "Xấu - Xáo trộn trong quan hệ tình cảm, thù hận, kiện tụng, tai nạn.", loai: "bad" },
        "Họa Hại": { ten: "Họa Hại", yNghia: "Xấu - Không may mắn, thị phi, thất bại.", loai: "bad" }
    };

    const BangTraCuu = {
        "Khảm": { nhom: "Đông Tứ Trạch", huong: { "Đông Nam": Cung["Sinh Khí"], "Đông": Cung["Thiên Y"], "Nam": Cung["Diên Niên"], "Bắc": Cung["Phục Vị"], "Tây Nam": Cung["Tuyệt Mệnh"], "Đông Bắc": Cung["Ngũ Quỷ"], "Tây Bắc": Cung["Lục Sát"], "Tây": Cung["Họa Hại"] } },
        "Ly": { nhom: "Đông Tứ Trạch", huong: { "Đông": Cung["Sinh Khí"], "Đông Nam": Cung["Thiên Y"], "Bắc": Cung["Diên Niên"], "Nam": Cung["Phục Vị"], "Tây Bắc": Cung["Tuyệt Mệnh"], "Tây": Cung["Ngũ Quỷ"], "Tây Nam": Cung["Lục Sát"], "Đông Bắc": Cung["Họa Hại"] } },
        "Chấn": { nhom: "Đông Tứ Trạch", huong: { "Nam": Cung["Sinh Khí"], "Bắc": Cung["Thiên Y"], "Đông Nam": Cung["Diên Niên"], "Đông": Cung["Phục Vị"], "Tây": Cung["Tuyệt Mệnh"], "Tây Bắc": Cung["Ngũ Quỷ"], "Đông Bắc": Cung["Lục Sát"], "Tây Nam": Cung["Họa Hại"] } },
        "Tốn": { nhom: "Đông Tứ Trạch", huong: { "Bắc": Cung["Sinh Khí"], "Nam": Cung["Thiên Y"], "Đông": Cung["Diên Niên"], "Đông Nam": Cung["Phục Vị"], "Đông Bắc": Cung["Tuyệt Mệnh"], "Tây Nam": Cung["Ngũ Quỷ"], "Tây": Cung["Lục Sát"], "Tây Bắc": Cung["Họa Hại"] } },
        "Càn": { nhom: "Tây Tứ Trạch", huong: { "Tây": Cung["Sinh Khí"], "Đông Bắc": Cung["Thiên Y"], "Tây Nam": Cung["Diên Niên"], "Tây Bắc": Cung["Phục Vị"], "Nam": Cung["Tuyệt Mệnh"], "Đông": Cung["Ngũ Quỷ"], "Bắc": Cung["Lục Sát"], "Đông Nam": Cung["Họa Hại"] } },
        "Khôn": { nhom: "Tây Tứ Trạch", huong: { "Đông Bắc": Cung["Sinh Khí"], "Tây": Cung["Thiên Y"], "Tây Bắc": Cung["Diên Niên"], "Tây Nam": Cung["Phục Vị"], "Bắc": Cung["Tuyệt Mệnh"], "Đông Nam": Cung["Ngũ Quỷ"], "Nam": Cung["Lục Sát"], "Đông": Cung["Họa Hại"] } },
        "Cấn": { nhom: "Tây Tứ Trạch", huong: { "Tây Nam": Cung["Sinh Khí"], "Tây Bắc": Cung["Thiên Y"], "Tây": Cung["Diên Niên"], "Đông Bắc": Cung["Phục Vị"], "Đông Nam": Cung["Tuyệt Mệnh"], "Bắc": Cung["Ngũ Quỷ"], "Đông": Cung["Lục Sát"], "Nam": Cung["Họa Hại"] } },
        "Đoài": { nhom: "Tây Tứ Trạch", huong: { "Tây Bắc": Cung["Sinh Khí"], "Tây Nam": Cung["Thiên Y"], "Đông Bắc": Cung["Diên Niên"], "Tây": Cung["Phục Vị"], "Đông": Cung["Tuyệt Mệnh"], "Nam": Cung["Ngũ Quỷ"], "Đông Nam": Cung["Lục Sát"], "Bắc": Cung["Họa Hại"] } }
    };

    const ketQua = BangTraCuu[menhQuai];
    return {
        nhomTrach: ketQua.nhom,
        cacHuong: ketQua.huong
    };
}