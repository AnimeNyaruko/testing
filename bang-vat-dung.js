(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const itemPage = "./xin-vat-dung-cu.html";
  const ownProfile = "./thanh-vien.html?xem=";
  const dateFormat = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short"
  });
  let expiryTimer;

  function pickupDeadline(timestamp) {
    return timestamp ? "Nhận trước " + dateFormat.format(timestamp) : "Đến khi có người nhận";
  }

  function member(owner, state) {
    if (owner && owner === state.memberId) {
      const profile = window.VillageProfile.readPublic()[state.memberPlan];
      return { name: profile?.name ?? "Thành viên Làng", area: profile?.residenceArea, url: ownProfile + state.memberPlan };
    }
    const requester = wallet.helpRequests.find(group => group.id === owner);
    const helper = wallet.itemDonors.find(entry => entry.id === owner);
    const url = owner === "bich-duyen" ? "./bich-duyen.html" : "./thanh-vien.html?tv=" + encodeURIComponent(owner);
    return { name: requester?.member ?? helper?.name ?? "Thành viên Làng", area: requester?.area ?? helper?.area, url };
  }

  function element(tag, label, className) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    if (className) node.className = className;
    return node;
  }

  function link(label, href, className = "text-link") {
    const node = element("a", label, className);
    node.href = href;
    return node;
  }

  function byline(item, state, showArea = false) {
    const author = member(item.owner, state);
    const node = element("p", "", "item-byline");
    node.append(link(author.name, author.url));
    if (showArea && author.area) node.append(" · " + author.area);
    return node;
  }

  function render(root, options = {}) {
    const { home = false, own = "", requestOffer } = options;
    const state = wallet.read();
    const now = Date.now();
    const { requests, offers, expired } = wallet.itemBoard(state, now);
    const requestColumn = element("section", "", "panel home-panel item-board-column");
    requestColumn.append(element("h3", "Đang xin"));
    const list = element("ul", "", "item-board-requests");
    for (const item of home ? requests.slice(0, 3) : requests) {
      const entry = element("li");
      entry.append(element("strong", item.description), byline(item, state, true));
      list.append(entry);
    }
    requestColumn.append(list);

    const offerColumn = element("section", "", "panel home-panel item-board-column");
    offerColumn.append(element("h3", "Đang cho"));
    const grid = element("div", "", "item-offer-grid");
    for (const item of home ? offers.slice(0, 2) : offers) {
      const card = element("article", "", "item-offer");
      if (!home) card.id = "cho-" + item.id;
      const photo = element("img", "", "item-photo");
      photo.src = item.photo;
      photo.alt = (item.illustrated ? "Ảnh minh họa " : "Ảnh thực tế ") + item.title;
      photo.loading = "lazy";
      const details = element("div", "", "item-offer-copy");
      const amount = wallet.itemAmount(item);
      details.append(element("h4", item.title), byline(item, state),
        element("strong", amount + " Hạt Lành", "item-offer-amount"),
        element("p", item.pickupArea ? "Nhận tại " + item.pickupArea : "Chưa ghi khu vực nhận", "item-byline"),
        element("p", pickupDeadline(item.expiresAt), "item-byline"));
      if (!home && item.description) details.append(element("p", item.description, "item-description"));
      if (item.illustrated) details.append(element("small", "Ảnh minh họa"));
      if (home) {
        details.append(link("Xem tin", itemPage + "#cho-" + item.id));
      } else if (own && item.owner === own) {
        details.append(element("p", "Tin của bạn", "item-byline"));
      } else {
        const button = element("button", "Xin món này · " + amount + " Hạt", "button button-secondary");
        button.type = "button";
        const status = element("p", "", "feedback");
        status.setAttribute("role", "status");
        button.addEventListener("click", () => requestOffer(item, status));
        details.append(button, status);
      }
      card.append(photo, details);
      grid.append(card);
    }
    if (!offers.length) grid.append(element("p", "Chưa có tin cho vật dụng nào."));
    offerColumn.append(grid);
    root.replaceChildren(requestColumn, offerColumn);
    if (!home && expired.length) {
      const archive = element("section", "", "panel home-panel item-archive");
      archive.append(element("h3", "Tin đã hết hạn"));
      const archiveList = element("ul", "", "item-board-requests");
      for (const item of expired) {
        const entry = element("li");
        entry.id = "cho-" + item.id;
        entry.append(element("strong", item.title), byline(item, state),
          element("p", "Hết thời hạn nhận · " + dateFormat.format(item.expiresAt), "item-byline"));
        archiveList.append(entry);
      }
      archive.append(archiveList);
      root.append(archive);
    }

    clearTimeout(expiryTimer);
    const nextExpiry = Math.min(...offers.filter(offer => offer.expiresAt).map(offer => offer.expiresAt));
    if (Number.isFinite(nextExpiry)) {
      expiryTimer = setTimeout(() => render(root, options), Math.max(1, nextExpiry - Date.now()));
    }
  }

  const home = document.getElementById("home-item-board");
  if (home) {
    const refresh = () => render(home, { home: true });
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    refresh();
  }
  window.VillageItemBoard = { render, member, pickupDeadline };
})();
