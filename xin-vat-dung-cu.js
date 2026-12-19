(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const board = window.VillageItemBoard;
  const role = new URLSearchParams(location.search).get("vai") === "nhung" ? "nhung" : "mine";
  const number = new Intl.NumberFormat("vi-VN");
  const get = id => document.getElementById(id);
  const input = get("item-description");
  const submit = get("item-submit");
  const status = get("item-status");
  const offerForm = get("item-offer-form");
  const photoInput = get("offer-photo");
  const photoPreview = get("offer-photo-preview");
  const destination = get("offer-destination");
  const duration = get("offer-duration");
  const deadline = get("offer-deadline");
  let offerPhoto = "";
  let photoRevision = 0;
  let overview;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text ?? "";
    if (className) node.className = className;
    return node;
  }

  function button(text, className, click) {
    const control = element("button", text, "button " + className);
    control.type = "button";
    control.addEventListener("click", click);
    return control;
  }

  function updateInput() {
    const count = wallet.itemWordCount(input.value);
    const tooLong = count > wallet.itemWordLimit;
    get("item-word-count").textContent = count + " / " + wallet.itemWordLimit + " chữ";
    input.setAttribute("aria-invalid", String(tooLong));
    submit.disabled = tooLong || count === 0 || !overview.eligible || overview.balance < wallet.itemPrice;
  }

  function showResult(result, message, errorStatus = status) {
    if (result.ok) render();
    if (result.ok) status.textContent = message;
    else errorStatus.textContent = result.message;
  }

  function makeRequest(item) {
    const card = element("article", "", "panel home-panel item-request");
    const done = item.status === "completed";
    const donor = item.donor ? board.member(item.donor, wallet.read()) : null;
    const amount = wallet.itemAmount(item);
    card.append(element("h3", done ? "Đã nhận vật dụng" : donor ? "Đã có người muốn cho" : "Đang chờ người cho"),
      element("p", item.description, "item-description"));
    if (done) {
      card.append(element("p", "Đã chuyển " + amount + " Hạt Lành cho " + donor.name + ".", "care-community-status"));
      return card;
    }
    if (donor) card.append(element("p", "Người muốn cho: " + donor.name, "care-community-status"));
    if (item.pickupArea) card.append(element("p", "Nhận tại " + item.pickupArea, "item-byline"));
    if (item.offerId) card.append(element("p", board.pickupDeadline(item.expiresAt), "item-byline"));
    const requestStatus = element("p", "", "feedback");
    requestStatus.setAttribute("role", "status");
    const actions = element("div", "", "item-actions");
    const label = element("label", "Người cho mẫu");
    const select = element("select");
    select.id = "item-donor-" + item.id;
    label.htmlFor = select.id;
    const empty = element("option", "Chọn người cho");
    empty.value = "";
    select.append(empty);
    for (const member of wallet.itemDonors) {
      const option = element("option", member.name);
      option.value = member.id;
      select.append(option);
    }
    select.value = item.donor;
    const choose = button("Đề nghị cho", "button-secondary", () => {
      const result = wallet.chooseItemDonor(role, item.id, select.value);
      showResult(result, "Đã ghi nhận người muốn cho vật dụng.", requestStatus);
    });
    choose.disabled = !select.value;
    select.addEventListener("change", () => { choose.disabled = !select.value; });
    if (!item.offerId) actions.append(label, select, choose);
    if (donor) actions.append(button("Đã nhận · Chuyển " + amount + " Hạt", "button-primary care-button", () => {
      showResult(wallet.finishItem(role, item.id), "Đã gửi " + amount + " Hạt Lành cho người cho vật dụng.", requestStatus);
    }));
    actions.append(button("Hủy yêu cầu", "button-secondary", () => {
      showResult(wallet.cancelItem(role, item.id), "Đã hủy yêu cầu và hoàn " + amount + " Hạt Lành.", requestStatus);
    }));
    card.append(actions, requestStatus);
    return card;
  }

  function render() {
    const state = wallet.read();
    overview = wallet.itemOverview(role, state);
    const totals = wallet.itemTotals(state);
    for (const [key, count] of Object.entries(totals)) {
      get("item-total-" + key).textContent = number.format(count);
    }
    const funds = get("item-wallet");
    funds.replaceChildren();
    const fields = [
      ["Khả dụng", number.format(overview.balance) + " Hạt"],
      ["Đang giữ", number.format(overview.reserved) + " Hạt"],
      ["Có thể đăng thêm", Math.floor(overview.balance / wallet.itemPrice) + " tin xin"]
    ];
    for (const [label, value] of fields) {
      const row = element("div");
      row.append(element("dt", label), element("dd", value));
      funds.append(row);
    }
    get("item-profile-link").hidden = overview.eligible;
    get("item-requests").replaceChildren(...(overview.entries.length
      ? overview.entries.slice().reverse().map(makeRequest)
      : [element("p", "Bạn chưa có yêu cầu xin vật dụng.", "care-description")]));
    board.render(get("item-board"), {
      own: role === "nhung" ? "hong-nhung" : state.memberId,
      requestOffer(item, feedback) {
        const result = wallet.createItem(role, "", item.id);
        const amount = wallet.itemAmount(item);
        showResult(result, "Đã gửi yêu cầu xin “" + item.title + "” và giữ trước " + amount + " Hạt Lành.", feedback);
        if (result.ok) get("item-requests-title").scrollIntoView({ block: "start" });
      }
    });
    updateOffer();
    updateInput();
  }

  function updateOffer() {
    const submitOffer = get("offer-submit");
    submitOffer.disabled = !overview.eligible || !offerPhoto ||
      !get("offer-title").value.trim() || !get("offer-area").value.trim();
    submitOffer.textContent = destination.value === "fund" ? "Gửi tặng Quỹ Làng" : "Đăng cho vật dụng";
  }

  function updateDeadline() {
    const toFund = destination.value === "fund";
    get("offer-amount-field").hidden = toFund;
    get("offer-duration-field").hidden = toFund;
    get("offer-amount").disabled = toFund;
    duration.disabled = toFund;
    get("offer-fund-note").hidden = !toFund;
    const urgent = !toFund && duration.value === "urgent";
    get("offer-deadline-field").hidden = !urgent;
    deadline.required = urgent;
    if (!urgent) return;
    const now = Date.now();
    const localInput = time => new Date(time + 7 * 60 * 60 * 1000).toISOString().slice(0, 16);
    deadline.min = localInput(now + 60_000);
    deadline.max = localInput(now + wallet.itemOfferWindow);
    if (!deadline.value) deadline.value = deadline.max;
  }

  photoInput.addEventListener("change", async () => {
    const revision = ++photoRevision;
    const feedback = get("offer-photo-status");
    const file = photoInput.files[0];
    offerPhoto = "";
    photoPreview.hidden = true;
    feedback.textContent = "";
    updateOffer();
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
      feedback.textContent = "Chọn ảnh JPG, PNG hoặc WebP dung lượng tối đa 10 MB.";
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      try {
        if (revision !== photoRevision) return;
        const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        let photo = canvas.toDataURL("image/jpeg", 0.82);
        if (!wallet.validItemPhoto(photo)) photo = canvas.toDataURL("image/jpeg", 0.62);
        if (!wallet.validItemPhoto(photo)) throw new Error("Ảnh quá lớn");
        offerPhoto = photo;
        photoPreview.src = photo;
        photoPreview.hidden = false;
        updateOffer();
      } finally {
        bitmap.close();
      }
    } catch {
      if (revision === photoRevision) feedback.textContent = "Không đọc được ảnh. Hãy thử chọn một ảnh khác.";
    }
  });

  get("offer-title").addEventListener("input", updateOffer);
  get("offer-area").addEventListener("input", updateOffer);
  duration.addEventListener("change", updateDeadline);
  destination.addEventListener("change", () => {
    updateDeadline();
    updateOffer();
  });
  get("item-fund-shortcut").addEventListener("click", () => {
    destination.value = "fund";
    updateDeadline();
    updateOffer();
  });
  offerForm.addEventListener("submit", event => {
    event.preventDefault();
    const toFund = destination.value === "fund";
    const result = wallet.createItemOffer(role, {
      title: get("offer-title").value,
      description: get("offer-description").value,
      photo: offerPhoto,
      amount: get("offer-amount").valueAsNumber,
      pickupArea: get("offer-area").value,
      urgent: duration.value === "urgent",
      expiresAt: Date.parse(deadline.value + ":00+07:00"),
      toFund
    });
    get("offer-status").textContent = result.ok
      ? (toFund ? "Đã ghi nhận vật dụng gửi tặng. Đang chờ Quỹ Làng tiếp nhận." : "Đã đăng tin và ảnh vật dụng.")
      : result.message;
    if (!result.ok) return;
    offerForm.reset();
    if (toFund) destination.value = "fund";
    offerPhoto = "";
    photoPreview.hidden = true;
    get("offer-photo-status").textContent = "";
    updateDeadline();
    render();
  });

  get(role === "nhung" ? "items-nhung" : "items-mine").setAttribute("aria-current", "page");
  input.addEventListener("input", updateInput);
  get("item-form").addEventListener("submit", event => {
    event.preventDefault();
    const result = wallet.createItem(role, input.value);
    if (result.ok) input.value = "";
    showResult(result, "Đã đăng yêu cầu và giữ trước 100 Hạt Lành.");
  });
  window.addEventListener("storage", render);
  window.addEventListener("pageshow", event => {
    updateDeadline();
    if (event.persisted) render();
  });
  window.addEventListener("focus", () => {
    updateDeadline();
    render();
  });
  if (new URLSearchParams(location.search).get("tang") === "quy") destination.value = "fund";
  updateDeadline();
  render();
})();
