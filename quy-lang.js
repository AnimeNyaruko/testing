(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const number = new Intl.NumberFormat("vi-VN");
  const date = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short"
  });
  const get = id => document.getElementById(id);
  const feedback = get("fund-feedback");

  function element(tag, value, className) {
    const node = document.createElement(tag);
    node.textContent = value ?? "";
    if (className) node.className = className;
    return node;
  }

  function redeem(id) {
    const result = wallet.redeemFundReward(id);
    feedback.textContent = result.ok
      ? "Đã đổi quà và trừ " + number.format(result.amount) + " Hạt Lành." : result.message;
    render();
    feedback.focus({ preventScroll: true });
  }

  function render() {
    const { balance, vip, rewards, redemptions, donations } = wallet.fundOverview();
    get("fund-balance").textContent = number.format(balance);
    get("fund-vip-link").hidden = vip.active;
    get("fund-vip-status").hidden = !vip.active;
    get("fund-vip-status").textContent = "VIP còn " + vip.days + " ngày";

    get("fund-rewards").replaceChildren(...rewards.map(reward => {
      const card = element("article", "", "panel home-panel directory-card fund-reward");
      const button = element("button", "Đổi " + number.format(reward.amount) + " Hạt", "button button-primary");
      button.type = "button";
      button.disabled = !vip.active || balance < reward.amount || reward.remaining === 0;
      button.setAttribute("aria-label", button.textContent + " · " + reward.title);
      button.addEventListener("click", async () => {
        button.disabled = true;
        if (navigator.locks) await navigator.locks.request("langthanhxuan.fund", () => redeem(reward.id));
        else redeem(reward.id);
      });
      card.append(element("span", reward.type, "fund-reward-type"), element("h3", reward.title),
        element("p", reward.detail));
      if (reward.id === "hoc-bong-500k") {
        const schools = element("details");
        schools.id = "fund-schools";
        schools.open = get(schools.id)?.open ?? false;
        schools.append(element("summary", "Xem danh sách trường", "text-link"),
          element("p", "Danh sách trường áp dụng đang được cập nhật."));
        card.append(schools);
      }
      card.append(button);
      if (reward.remaining != null) {
        const note = reward.remaining === 0 ? "Đã hết phiếu" : "Còn " + reward.remaining + "/" + reward.stock + " phiếu";
        card.append(element("small", note));
      }
      return card;
    }));

    get("fund-history").replaceChildren(...redemptions.slice().reverse().map(entry => {
      const row = element("li");
      row.append(element("strong", entry.title),
        element("p", number.format(entry.amount) + " Hạt Lành · " + date.format(entry.redeemedAt), "item-byline"));
      return row;
    }));
    get("fund-history-empty").hidden = Boolean(redemptions.length);

    get("fund-donations").replaceChildren(...donations.slice().reverse().map(offer => {
      const row = element("li");
      row.append(element("strong", offer.title), element("p", offer.pickupArea + " · Chờ Quỹ Làng tiếp nhận", "item-byline"));
      return row;
    }));
    get("fund-donations-empty").hidden = Boolean(donations.length);
  }

  window.addEventListener("storage", render);
  window.addEventListener("pageshow", render);
  window.addEventListener("focus", render);
  render();
})();
