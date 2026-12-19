(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const { careDemo } = wallet;
  const number = new Intl.NumberFormat("vi-VN");
  const requesterLink = "./thanh-vien.html?tv=hong-nhung&viec=" + careDemo.job;
  const helperLink = "./bich-duyen.html#lich-su";
  const requesterOwnerLink = requesterLink + "&vai=nhung#lich-su";
  const helperOwnerLink = "./bich-duyen.html?vai=duyen#lich-su";
  const helperContactLink = "./bich-duyen.html?tu=nhung#lien-he";
  const communityLink = "./dang-giup-nhau.html";
  const changeEvent = "village-care-change";

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text ?? "";
    if (className) node.className = className;
    return node;
  }

  function link(text, url, className = "text-link") {
    const node = element("a", text, className);
    node.href = url;
    return node;
  }

  function button(text, action) {
    const node = element("button", text, "button button-primary care-button");
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function update(action, status) {
    const result = action();
    if (result.ok) window.dispatchEvent(new Event(changeEvent));
    else status.textContent = result.message;
    return result.ok;
  }

  function requestAction() {
    const container = element("div", "", "care-request-action");
    const render = () => {
      const { stage } = wallet.careSummary();
      if (stage !== "open") {
        const label = stage === "settled" ? "Xem xác nhận" : "Xem lịch sử";
        container.replaceChildren(link(label, "#lich-su", "help-button"));
        return;
      }
      const accept = button("Bích Duyên nhận giúp", () => {
        if (update(() => {
          const result = wallet.acceptCare();
          if (result.ok) {
            const url = new URL(location.href);
            url.searchParams.set("vai", "duyen");
            window.history.replaceState(null, "", url);
          }
          return result;
        }, document.getElementById("member-status"))) {
          const history = document.getElementById("lich-su");
          history.scrollIntoView({ block: "start" });
          history.querySelector("h2").focus({ preventScroll: true });
        }
      });
      accept.classList.add("care-accept");
      container.replaceChildren(accept);
    };
    window.addEventListener(changeEvent, render);
    window.addEventListener("storage", render);
    window.addEventListener("pageshow", render);
    render();
    return container;
  }

  function ledgerRow(list, description, amount, entryLink) {
    const row = element("li");
    const value = (amount > 0 ? "+" : "−") + number.format(Math.abs(amount)) + " Hạt";
    row.append(entryLink ?? element("span", description), element("strong", value));
    list.append(row);
  }

  function receiptImage(sequence) {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 530;
    const ctx = canvas.getContext("2d");
    const write = (text, x, y, size, color, weight = 500) => {
      ctx.font = weight + " " + size + 'px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    };
    ctx.fillStyle = "#eaf6ee";
    ctx.fillRect(0, 0, 960, 530);
    ctx.fillStyle = "#fffefa";
    ctx.fillRect(30, 30, 900, 470);
    ctx.strokeStyle = "#c5e0d2";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 900, 470);
    write("LÀNG THANH XUÂN", 63, 84, 23, "#176b59", 750);
    write("Gieo hạt lành thành công lần " + sequence, 508, 84, 23, "#176b59", 750);
    write(careDemo.title, 63, 156, 54, "#17372e", 750);
    write(careDemo.day + " · 1 lần", 63, 201, 27, "#4f665e");
    ctx.fillStyle = "#edf7f0";
    ctx.fillRect(63, 230, 834, 120);
    write("NGƯỜI ĐƯỢC GIÚP", 87, 273, 20, "#4f665e", 650);
    write(careDemo.requester, 87, 319, 35, "#17372e", 750);
    write("NGƯỜI GIÚP", 533, 273, 20, "#4f665e", 650);
    write(careDemo.helper, 533, 319, 35, "#17372e", 750);
    write(number.format(careDemo.amount) + " Hạt Lành", 63, 417, 47, "#176b59", 750);
    write("Hồng Nhung đã chuyển cho Bích Duyên", 63, 461, 23, "#4f665e");
    return canvas.toDataURL("image/png");
  }

  function makeReceipt(receiptNumber) {
    const sequence = String(receiptNumber).padStart(5, "0");
    const figure = element("figure", "", "care-receipt");
    const image = element("img");
    image.width = 960;
    image.height = 530;
    image.src = receiptImage(sequence);
    image.alt = "Gieo hạt lành thành công lần " + sequence + ". " + careDemo.helper + " giúp " +
      careDemo.requester + " việc nhà sáng Chủ nhật, 1 lần. " + careDemo.requester +
      " đã chuyển " + careDemo.amount + " Hạt Lành cho " + careDemo.helper + ".";
    const download = link("Tải ảnh lần " + sequence, image.src);
    download.download = "gieo-hat-lanh-" + sequence + ".png";
    figure.append(image, download);
    return figure;
  }

  function contact(name, phone) {
    const verifiedPhone = /^0[35789]\d{8}$/.test(phone);
    const box = element("details", "", "care-notice");
    box.id = "lien-he";
    box.append(element("summary", "Zalo " + name + " · " + phone));
    if (verifiedPhone) {
      box.append(link("Mở Zalo để nhắn tin", "https://zalo.me/" + phone, "button button-primary"));
    } else {
      box.append(element("p", "Đây là số minh họa. Bản demo chưa mở cuộc trò chuyện Zalo thật.", "care-description"));
    }
    return box;
  }

  function emailNotice() {
    const box = element("aside", "", "care-notice");
    box.append(element("h3", "Thông báo email mô phỏng"),
      element("p", "Đến " + careDemo.requesterEmail, "care-description"),
      element("p", "Bích Duyên đã nhận giúp việc nhà sáng Chủ nhật."),
      link("Xem hồ sơ người nhận giúp", helperContactLink));
    return box;
  }

  function finishForm(role, status) {
    const form = element("form", "", "care-completion");
    const label = element("label", "Đánh giá đối phương");
    const select = element("select");
    select.id = "rating-" + role;
    label.htmlFor = select.id;
    const skip = element("option", "Bỏ qua đánh giá");
    skip.value = "";
    select.append(skip);
    for (const stars of [1, 2, 3, 4, 5]) {
      const option = element("option", stars + " sao");
      option.value = stars;
      select.append(option);
    }
    const submit = element("button", "Xác nhận hoàn thành", "button button-primary care-button");
    submit.type = "submit";
    form.append(label, select, submit);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const rating = select.value ? Number(select.value) : null;
      if (update(() => wallet.completeCare(role, rating), status)) {
        document.querySelector("#lich-su h2").focus({ preventScroll: true });
      }
    });
    return form;
  }

  function activeHelpCard({ job, requester, helper }, currentMemberId) {
    const card = element("article", "", "panel home-panel member-section");
    const title = currentMemberId ? job.title : helper.name + " giúp " + requester.member + " · " + job.title;
    card.append(element(currentMemberId ? "h3" : "h2", title),
      element("p", "Đang giúp", "care-community-status"));
    if (currentMemberId !== requester.id) {
      card.append(link("Xem hồ sơ " + requester.member, "./thanh-vien.html?tv=" + requester.id + "#dang-giup"));
    }
    if (currentMemberId !== job.helperId) {
      card.append(link("Xem hồ sơ " + helper.name, "./thanh-vien.html?tv=" + job.helperId + "#dang-giup"));
    }
    return card;
  }

  function showCommunity(root) {
    const headingTag = root.dataset.headingLevel === "3" ? "h3" : "h2";

    function story({ title, requester, helper, area, detail, done, seeds, requesterUrl, helperUrl }) {
      const card = element("article", "", "panel community-story");
      const content = element("div", "", "community-story-content");
      const status = element("p", done ? "Đã hoàn thành" : "Đang giúp",
        "community-story-state" + (done ? " is-complete" : ""));
      const people = element("p", "", "community-story-people");
      people.append(link(helper, helperUrl), " giúp ", link(requester, requesterUrl));
      content.append(status, element(headingTag, title), people);
      const context = [area, detail].filter(Boolean).join(" · ");
      if (context) content.append(element("p", context, "community-story-detail"));
      if (seeds) content.append(element("p", seeds, "community-story-detail"));
      card.append(content);
      return card;
    }

    function render() {
      const data = wallet.careSummary();
      const cards = wallet.activeHelp.map(({ job, requester, helper }) => story({
        title: job.title, requester: requester.member, helper: helper.name, area: requester.area,
        detail: job.detail, requesterUrl: "./thanh-vien.html?tv=" + requester.id + "#dang-giup",
        helperUrl: "./thanh-vien.html?tv=" + job.helperId + "#dang-giup"
      }));
      if (data.stage === "held" || data.stage === "settled") {
        const done = data.stage === "settled";
        const amount = number.format(careDemo.amount) + " Hạt Lành";
        const area = wallet.helpRequests.find(requester => requester.jobs.some(job => job.id === careDemo.job))?.area;
        cards.unshift(story({
          title: careDemo.title, requester: careDemo.requester, helper: careDemo.helper,
          area, detail: careDemo.day, done, requesterUrl: requesterLink + "#lich-su", helperUrl: helperLink,
          seeds: done ? "Đã chuyển " + amount : "Quỹ Làng đang giữ " + amount
        }));
      }
      if (!cards.length) cards.push(element("p", "Chưa có việc nào đã được hai bên chốt.", "care-description"));
      root.replaceChildren(...cards);
    }
    window.addEventListener(changeEvent, render);
    window.addEventListener("storage", render);
    window.addEventListener("pageshow", render);
    render();
  }

  function mount(root, role) {
    const isRequester = role === "requester";
    const render = () => {
      const data = wallet.careSummary();
      const done = data.stage === "settled";
      const params = new URLSearchParams(location.search);
      const canSeeContact = isRequester ? params.get("vai") === "duyen" : params.get("tu") === "nhung";
      const isOwner = params.get("vai") === (isRequester ? "nhung" : "duyen");
      const ownLink = isRequester ? requesterOwnerLink : helperOwnerLink;
      const stats = element("div", "", "profile-stats");
      if (!isRequester) stats.append(element("span", "Đã giúp " + data.helperHelps + " người"));
      stats.append(element("span", "Số dư " + number.format(isRequester ? data.requesterBalance : data.helperBalance) + " Hạt Lành"));
      const rating = data.ratings[isRequester ? "helper" : "requester"];
      if (rating) stats.append(element("span", "Uy tín " + rating + "/5 sao · 1 đánh giá"));

      const history = element("section", "", "panel home-panel member-section");
      history.id = "lich-su";
      const title = element("h2", "Lịch sử giúp đỡ");
      title.tabIndex = -1;
      history.append(title);
      const actions = element("div", "", "care-actions");
      const status = element("p", "", "feedback");
      status.setAttribute("role", "status");

      if (canSeeContact && data.stage !== "open") {
        history.append(contact(isRequester ? careDemo.requester : careDemo.helper,
          isRequester ? careDemo.requesterZalo : careDemo.helperZalo));
      }
      if (isRequester && isOwner && data.stage !== "open") history.append(emailNotice());
      if (!isOwner && !done && data.stage !== "open") {
        actions.append(link(isRequester ? "Thử vai Hồng Nhung" : "Thử vai Bích Duyên", ownLink));
      }

      if (done) {
        const summary = isRequester
          ? "Được Bích Duyên giúp việc nhà sáng Chủ nhật · 1 lần"
          : "Đã giúp Hồng Nhung việc nhà sáng Chủ nhật · 1 lần";
        const otherLink = isRequester ? helperLink : requesterLink + "#lich-su";
        history.append(element("h3", summary, "care-history-title"), makeReceipt(data.receiptNumber));
        actions.append(link(isRequester ? "Xem hồ sơ Bích Duyên" : "Xem hồ sơ Hồng Nhung", otherLink));
      } else if (data.stage === "held") {
        history.append(element("h3", "Việc nhà sáng Chủ nhật đang được thực hiện", "care-history-title"),
          element("p", "Quỹ Làng đang giữ " + number.format(data.held) + " Hạt Lành. Hạt sẽ vào ví Bích Duyên khi cả hai bên xác nhận hoàn thành.", "care-description"),
          element("p", "Xác nhận của Hồng Nhung: " + (data.completions.requester ? "đã hoàn thành" : "đang chờ") + ".",
            "care-description"),
          element("p", "Xác nhận của Bích Duyên: " + (data.completions.helper ? "đã hoàn thành" : "đang chờ") + ".",
            "care-description"));
        if (isOwner && !data.completions[role]) history.append(finishForm(role, status));
        actions.append(link(isRequester ? "Sang hồ sơ Bích Duyên" : "Sang hồ sơ Hồng Nhung",
          isRequester ? helperOwnerLink : requesterOwnerLink), link("Dân làng đang giúp nhau điều gì", communityLink));
      } else if (data.stage === "accepted") {
        const summary = isRequester ? "Bích Duyên đã nhận giúp việc nhà sáng Chủ nhật" :
          "Đã nhận giúp Hồng Nhung việc nhà sáng Chủ nhật";
        history.append(element("h3", summary, "care-history-title"),
          element("p", "Hai bên có thể trao đổi trước. Khi đã thống nhất, Nhung gửi Hạt Lành vào Quỹ Làng.", "care-description"));
        if (isRequester && isOwner) {
          history.append(button("Xác nhận gửi 500 Hạt Lành", () => {
            if (update(wallet.reserveCare, status)) document.querySelector("#lich-su h2").focus({ preventScroll: true });
          }));
        } else if (!isRequester && isOwner) {
          actions.append(link("Xem Zalo Hồng Nhung", requesterLink + "&vai=duyen#lien-he"));
        } else {
          actions.append(link("Mở hồ sơ Hồng Nhung", requesterLink + "#lich-su"));
        }
      } else {
        history.append(element("p", "Chưa có lượt giúp việc nhà giữa Nhung và Duyên.", "care-description"));
        if (!isRequester) history.append(link("Xem việc nhà Hồng Nhung đang cần giúp", requesterLink));
      }
      history.append(actions, status);

      const ledger = element("section", "", "panel home-panel member-section");
      ledger.append(element("h2", "Giao dịch Hạt Lành"));
      const rows = element("ul", "", "care-ledger");
      ledgerRow(rows, "Hoàn thành hồ sơ", data.welcome);
      if (isRequester) {
        for (const consultation of careDemo.consultations) {
          const activity = link("Tư vấn luật cho " + consultation.name + " · 1 lần", consultation.url);
          ledgerRow(rows, "", consultation.amount, activity);
        }
        if (done) ledgerRow(rows, "Chuyển cho Bích Duyên · Giúp việc nhà", -careDemo.amount);
        else if (data.held) ledgerRow(rows, "Tạm giữ tại Quỹ Làng", -data.held);
      } else {
        ledgerRow(rows, "Ba lượt hỗ trợ trước", careDemo.previousEarned);
        if (done) ledgerRow(rows, "Nhận từ Hồng Nhung · Giúp việc nhà", careDemo.amount);
      }
      const total = element("div", "", "care-ledger-total");
      total.append(element("span", "Số dư"), element("strong",
        number.format(isRequester ? data.requesterBalance : data.helperBalance) + " Hạt Lành"));
      ledger.append(rows, total);
      root.replaceChildren(stats, history, ledger);
      root.hidden = false;
    };

    window.addEventListener(changeEvent, render);
    window.addEventListener("storage", render);
    window.addEventListener("pageshow", render);
    render();
  }

  window.VillageCare = { mount, requestAction, activeHelpCard };
  const own = document.querySelector("[data-care-profile]");
  if (own) mount(own, own.dataset.careProfile);
  const residence = document.getElementById("helper-residence");
  if (residence) residence.textContent = wallet.itemDonors.find(member => member.id === "bich-duyen").area;
  const community = document.getElementById("care-community");
  if (community) showCommunity(community);
})();
