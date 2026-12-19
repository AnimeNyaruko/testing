(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const form = document.getElementById("vip-form");
  const packages = {
    quarter: { file: "vip-3-thang", label: "VietQR gói VIP 3 tháng, 30.000 đồng", note: "ung ho LTX 3 thang" },
    year: { file: "vip-1-nam", label: "VietQR gói VIP 1 năm, 100.000 đồng", note: "ung ho LTX 1 nam" }
  };
  const get = id => document.getElementById(id);
  const packageField = form.elements.namedItem("vip-package");
  const dateFormat = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short"
  });
  let refreshTimer;

  function showPackage() {
    const { file, label, note } = packages[packageField.value];
    const qr = get("vip-qr");
    qr.src = "./assets/" + file + ".png";
    qr.alt = label;
    get("vip-transfer-note").textContent = "Nội dung chuyển khoản " + note;
  }

  function render() {
    const state = wallet.read();
    const vip = wallet.vipStatus(state);
    const eligible = wallet.completedMember(state);
    get("vip-status").textContent = vip.active
      ? "VIP còn " + vip.days + " ngày · Hết hạn " + dateFormat.format(vip.expiresAt)
      : vip.expiresAt ? "Gói VIP đã hết hạn." : "Tài khoản thường";
    get("vip-activate").disabled = !eligible || vip.active;
    get("vip-profile-link").hidden = eligible;
    clearTimeout(refreshTimer);
    if (vip.active) {
      const day = 86_400_000;
      const next = vip.expiresAt - (vip.days - 1) * day;
      refreshTimer = setTimeout(render, Math.max(1, next - Date.now()));
    }
  }

  form.addEventListener("change", showPackage);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const result = wallet.activateDemoVip(packageField.value);
    get("vip-feedback").textContent = result.ok ? "Đã kích hoạt VIP thử trên trình duyệt này." : result.message;
    if (result.ok) window.dispatchEvent(new Event("village-vip-change"));
    render();
  });
  window.addEventListener("storage", render);
  window.addEventListener("pageshow", render);
  showPackage();
  render();
})();
