(function () {
  "use strict";

  const catalog = window.VillageTags;
  const info = window.VillageProfile;
  const directory = window.VillageAreas;
  const wallet = window.VillageSeeds;
  const requestedInvite = new URLSearchParams(location.search).get("gioi-thieu") ?? "";
  const inviteCode = /^\d{6}$/.test(requestedInvite) ? requestedInvite : "";
  const storageKey = "langthanhxuan.demo.profile.v1";
  const get = id => document.getElementById(id);
  const selectedList = get("selected-tags");
  const availableList = get("available-tags");
  const categories = get("categories");
  const search = get("search");
  const finish = get("finish");
  const saveStatus = get("save-status");
  const nameInput = get("display-name");
  const genderInput = get("profile-gender");
  const emailInput = get("profile-email");
  const phoneInput = get("zalo-phone");
  const residenceArea = get("residence-area");
  const betaConfirmed = get("beta-confirmed");
  const birthInputs = Object.fromEntries(["day", "month", "year"].map(part => [part, get("birth-" + part)]));
  const fileInput = get("avatar-upload");
  const photoConfirmed = get("photo-confirmed");
  const avatarOptions = get("avatar-options");
  const preferencesList = get("preferences-list");
  const savedPlan = wallet.read().memberPlan;
  let plan = !inviteCode && wallet.vipStatus().active ? "vip" : "standard";

  function validPersonal(profile) {
    return profile.name && info.validEmail(profile.email) && info.phoneNumber(profile.phone) &&
      directory.getArea(profile.residenceArea) && profile.betaConfirmed && info.validAge(profile.birth) &&
      (!info.isUploaded(profile.avatar) || profile.photoConfirmed);
  }

  function load() {
    let data;
    try {
      data = inviteCode ? null : JSON.parse(localStorage.getItem(storageKey));
    } catch {
      data = null;
    }

    return Object.fromEntries(Object.keys(catalog.limits).map(value => {
      const record = value === "standard" && plan === "standard" && savedPlan === "vip"
        ? data?.vip ?? data?.standard : data?.[value] ?? data?.[savedPlan];
      const selected = catalog.getSelection(record?.selected, value);
      const profile = {
        selected,
        name: typeof record?.name === "string" ? record.name : "",
        gender: info.getGender(record?.gender),
        email: typeof record?.email === "string" ? record.email : "",
        phone: typeof record?.phone === "string" ? record.phone : "",
        residenceArea: typeof record?.residenceArea === "string" ? record.residenceArea : "",
        betaConfirmed: record?.betaConfirmed === true,
        birth: Object.fromEntries(Object.keys(birthInputs).map(part => [
          part, Number.isFinite(record?.birth?.[part]) ? record.birth[part] : null
        ])),
        avatar: info.getAvatar(record?.avatar),
        photoConfirmed: record?.photoConfirmed === true,
        preferences: Array.isArray(record?.preferences)
          ? catalog.sensitiveLabels.filter(label => record.preferences.includes(label)) : []
      };
      profile.saved = record?.saved === true && Boolean(validPersonal(profile)) &&
        catalog.getProgress(selected, value).ready;
      return [value, profile];
    }));
  }

  const profiles = load();
  let category = catalog.groups[0].id;
  let avatarUpload = 0;
  let invitedMember = "";
  const residencePicker = directory.connectPicker(residenceArea, get("residence-options"), get("residence-error"), updatePersonal);

  function persist() {
    if (inviteCode) return true;
    try {
      localStorage.setItem(storageKey, JSON.stringify(profiles));
      return true;
    } catch {
      return false;
    }
  }

  function makeTag(tag, removable, selected, atLimit) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = removable ? "chip chip-remove" : "chip";
    button.classList.toggle("chip-private", tag.private);
    button.dataset.tag = tag.id;
    const label = removable || search.value.trim() ? catalog.displayLabel(tag) : tag.label;

    if (removable) {
      button.setAttribute("aria-label", "Bỏ thẻ " + label + (tag.private ? " (Bí mật)" : ""));
      button.append(label);
    } else {
      button.setAttribute("aria-pressed", String(selected));
      if (atLimit && !selected) button.setAttribute("aria-disabled", "true");
    }

    const symbol = document.createElement("span");
    symbol.className = "chip-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = removable ? "×" : selected ? "✓" : "+";
    button.append(symbol);
    if (!removable) button.append(label);

    item.append(button);
    return item;
  }

  function renderSelected() {
    const { selected } = profiles[plan];
    get("empty-selected").hidden = selected.length > 0;
    selectedList.replaceChildren(...selected.map(id => makeTag(catalog.byId.get(id), true)));
  }

  function renderCatalog() {
    const { selected } = profiles[plan];
    const limit = catalog.limits[plan];
    const query = catalog.normalize(search.value);
    const group = catalog.groups.find(entry => entry.id === category);
    const matches = catalog.tags.filter(tag => {
      if (!query) return tag.group === category;
      return tag.private === Boolean(group.private) && tag.search.includes(query);
    });
    const atLimit = selected.length >= limit;

    for (const button of categories.children) {
      button.setAttribute("aria-pressed", String(!query && button.dataset.category === category));
    }

    get("category-title").textContent = query ? "Kết quả tìm kiếm" : group.label;
    get("category-required").hidden = Boolean(query) || !group.required;
    const note = get("catalog-note");
    let message = query ? (matches.length ? matches.length + " thẻ phù hợp." : "Không tìm thấy thẻ phù hợp.")
      : group.required ? "Chọn ít nhất 1 thẻ trong nhóm này." : "";
    if (group.private) message = [message, "Các thẻ này chỉ hiển thị khi bạn chỉnh sửa hồ sơ."].filter(Boolean).join(" ");
    if (atLimit) message = [message, "Đã đủ " + limit + " thẻ. Bỏ một thẻ để chọn thêm."].filter(Boolean).join(" ");
    if (note.textContent !== message) note.textContent = message;
    note.hidden = !message;

    const selectedIds = new Set(selected);
    availableList.replaceChildren(...matches.map(tag => makeTag(tag, false, selectedIds.has(tag.id), atLimit)));
  }

  function renderProgress(message) {
    const profile = profiles[plan];
    const { selected, saved } = profile;
    const progress = catalog.getProgress(selected, plan);
    const badBirthInput = Object.values(birthInputs).some(input => input.validity.badInput);
    const hasPersonal = Boolean(validPersonal(profile)) && !badBirthInput;
    const invalidEmail = Boolean(profile.email && !info.validEmail(profile.email));
    const invalidPhone = Boolean(profile.phone && !info.phoneNumber(profile.phone));
    emailInput.setAttribute("aria-invalid", String(invalidEmail));
    phoneInput.setAttribute("aria-invalid", String(invalidPhone));
    const error = [invalidEmail && "Email chưa hợp lệ.", invalidPhone && "Nhập số di động Việt Nam đăng ký Zalo."].filter(Boolean).join(" ");
    if (get("contact-error").textContent !== error) get("contact-error").textContent = error;
    const age = info.getAge(profile.birth);
    const birthComplete = profile.birth.month !== null && profile.birth.year !== null;
    const invalidAge = badBirthInput || (birthComplete && (age === null || age < 30 || age > 60));
    for (const input of Object.values(birthInputs)) input.setAttribute("aria-invalid", String(invalidAge));
    const ageNote = get("age-note");
    const ageMessage = invalidAge ? "Kiểm tra ngày sinh và bảo đảm tuổi từ 30 đến 60."
      : birthComplete ? "Tuổi của bạn là " + age + (profile.birth.day === null ? " (tính theo tháng và năm sinh)." : ".")
        : "Bắt buộc có tháng và năm sinh. Độ tuổi tham gia từ 30 đến 60.";
    if (ageNote.textContent !== ageMessage) ageNote.textContent = ageMessage;
    const limit = catalog.limits[plan];
    const count = selected.length + " / " + limit;
    if (get("counter").textContent !== count) get("counter").textContent = count;

    const account = plan === "vip" ? "VIP" : "thường";
    const vip = wallet.vipStatus();
    get("account-tier").textContent = vip.active ? "VIP còn " + vip.days + " ngày" : "Tài khoản thường";
    get("plan-limit").textContent = "Tài khoản " + account + " chọn tối đa " + limit + " thẻ.";
    get("minimum-count").textContent = Math.min(selected.length, catalog.minimum) + "/" + catalog.minimum;
    get("minimum-check").classList.toggle("met", progress.hasMinimum);
    get("personal-check").classList.toggle("met", hasPersonal);
    get("personal-status").textContent = hasPersonal ? "Đã đạt" : "Chưa đạt";
    for (const [name, met] of [["interest", progress.groupChecks.interests], ["goal", progress.groupChecks.goals], ["work", progress.groupChecks.work]]) {
      get(name + "-check").classList.toggle("met", met);
      get(name + "-status").textContent = met ? "Đã đạt" : "Chưa đạt";
    }

    get("progress").max = progress.total + 1;
    get("progress").value = progress.completed + Number(hasPersonal);
    get("progress-label").textContent = get("progress").value + "/" + get("progress").max;
    finish.disabled = Boolean(invitedMember) || !(progress.ready && hasPersonal);
    saveStatus.textContent = message ?? (saved ? "Đã lưu hồ sơ thử nghiệm." : "");
    const preview = get("public-preview");
    const publicPlan = wallet.read().memberPlan;
    preview.hidden = inviteCode ? !invitedMember : !saved || !info.readPublic()[publicPlan];
    preview.href = inviteCode ? "./thanh-vien.html?moi=" + invitedMember : "./thanh-vien.html?xem=" + publicPlan;
  }

  function renderAvatar() {
    const profile = profiles[plan];
    get("avatar-preview").replaceChildren(info.makeAvatar(document, profile.avatar, "Ảnh đại diện đã chọn"));
    get("photo-consent").hidden = !info.isUploaded(profile.avatar);
    photoConfirmed.checked = profile.photoConfirmed;
    for (const input of avatarOptions.querySelectorAll("input")) input.checked = input.value === profile.avatar;
  }

  function render(message) {
    const profile = profiles[plan];
    nameInput.value = profile.name;
    genderInput.value = profile.gender;
    emailInput.value = profile.email;
    phoneInput.value = profile.phone;
    residenceArea.value = profile.residenceArea;
    betaConfirmed.checked = profile.betaConfirmed;
    for (const [part, input] of Object.entries(birthInputs)) input.value = profile.birth[part] ?? "";
    residencePicker.close();
    residencePicker.validate();
    for (const input of preferencesList.querySelectorAll("input")) input.checked = profile.preferences.includes(input.value);
    renderAvatar();
    renderSelected();
    renderCatalog();
    renderProgress(message);
  }

  function updateTag(event) {
    const button = event.target.closest("button[data-tag]");
    if (!button) return;
    const list = event.currentTarget;
    const profile = profiles[plan];
    const id = button.dataset.tag;
    const next = catalog.toggleTag(profile.selected, id, plan);
    if (next === profile.selected) return;

    const sibling = button.parentElement.nextElementSibling ?? button.parentElement.previousElementSibling;
    const siblingId = sibling?.firstElementChild.dataset.tag;
    profile.selected = next;
    profile.saved = false;
    const stored = persist();
    renderSelected();
    renderCatalog();
    renderProgress(stored ? undefined : "Các thay đổi hiện chỉ được giữ trong phiên này.");

    const findButton = (container, tagId) => [...container.querySelectorAll("button")]
      .find(control => control.dataset.tag === tagId);
    const focus = findButton(list, id) ?? findButton(list, siblingId) ?? findButton(availableList, id) ?? search;
    focus.focus({ preventScroll: true });
  }

  for (const group of catalog.groups) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category";
    button.dataset.category = group.id;
    button.textContent = group.label;
    button.addEventListener("click", () => {
      category = group.id;
      search.value = "";
      renderCatalog();
    });
    categories.append(button);
  }

  function syncAccountTier() {
    const next = !inviteCode && wallet.vipStatus().active ? "vip" : "standard";
    if (plan !== next) {
      avatarUpload += 1;
      get("avatar-status").textContent = "";
      if (next === "standard" || !profiles.vip.name) {
        const draft = profiles[plan];
        profiles[next] = { ...draft, selected: catalog.getSelection(draft.selected, next) };
      }
      plan = next;
    }
    render();
  }
  window.addEventListener("pageshow", event => { if (event.persisted) syncAccountTier(); });
  window.addEventListener("focus", () => {
    if (!inviteCode && (plan === "vip") !== wallet.vipStatus().active) syncAccountTier();
  });
  window.addEventListener("storage", event => {
    if (event.key === "langthanhxuan.demo.seeds.v1" && !inviteCode &&
        (plan === "vip") !== wallet.vipStatus().active) syncAccountTier();
  });

  search.addEventListener("input", renderCatalog);
  selectedList.addEventListener("click", updateTag);
  availableList.addEventListener("click", updateTag);
  function saveDraft(profile) {
    profile.saved = false;
    const stored = persist();
    renderProgress(stored ? undefined : "Các thay đổi hiện chỉ được giữ trong phiên này.");
    return stored;
  }

  function updatePersonal() {
    const profile = profiles[plan];
    profile.name = nameInput.value.trim();
    profile.gender = info.getGender(genderInput.value);
    profile.email = emailInput.value.trim();
    profile.phone = phoneInput.value.trim();
    profile.residenceArea = residenceArea.value.trim();
    profile.betaConfirmed = betaConfirmed.checked;
    for (const [part, input] of Object.entries(birthInputs)) {
      profile.birth[part] = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : null;
    }
    saveDraft(profile);
  }

  for (const input of [nameInput, genderInput, emailInput, phoneInput, residenceArea, betaConfirmed, ...Object.values(birthInputs)]) {
    input.addEventListener("input", updatePersonal);
  }

  for (const option of info.avatars) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    const caption = document.createElement("span");
    label.className = "avatar-option";
    input.type = "radio";
    input.name = "avatar-option";
    input.value = option.id;
    input.className = "visually-hidden";
    caption.textContent = option.label;
    const thumb = info.makeAvatar(document, option.id, option.label);
    thumb.setAttribute("aria-hidden", "true");
    label.append(input, thumb, caption);
    avatarOptions.append(label);
  }

  avatarOptions.addEventListener("change", event => {
    avatarUpload += 1;
    const profile = profiles[plan];
    profile.avatar = event.target.value;
    profile.photoConfirmed = false;
    renderAvatar();
    get("avatar-status").textContent = "";
    saveDraft(profile);
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    const revision = ++avatarUpload;
    const status = get("avatar-status");
    status.textContent = "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
      status.textContent = "Chọn ảnh JPG, PNG hoặc WebP dung lượng tối đa 10 MB.";
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      try {
        if (revision !== avatarUpload) return;
        const size = 320;
        const side = Math.min(bitmap.width, bitmap.height);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const context = canvas.getContext("2d");
        context.fillStyle = "#f6faf7";
        context.fillRect(0, 0, size, size);
        context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
        const profile = profiles[plan];
        profile.avatar = canvas.toDataURL("image/jpeg", 0.83);
        profile.photoConfirmed = false;
        renderAvatar();
        if (saveDraft(profile)) status.textContent = "Ảnh đã được cắt vuông. Xác nhận ảnh chính chủ để nhận Hạt Lành khi lưu.";
      } finally {
        bitmap.close();
      }
    } catch {
      if (revision === avatarUpload) status.textContent = "Không đọc được ảnh. Hãy thử chọn một tệp ảnh khác.";
    }
  });

  photoConfirmed.addEventListener("change", () => {
    const profile = profiles[plan];
    profile.photoConfirmed = photoConfirmed.checked;
    saveDraft(profile);
  });

  for (const text of catalog.sensitiveLabels) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = text;
    label.className = "location-check";
    label.append(input, text);
    preferencesList.append(label);
  }

  preferencesList.addEventListener("change", () => {
    const profile = profiles[plan];
    profile.preferences = [...preferencesList.querySelectorAll("input:checked")].map(input => input.value);
    saveDraft(profile);
  });

  finish.addEventListener("click", () => {
    if (plan === "vip" && !wallet.vipStatus().active) {
      syncAccountTier();
      return;
    }
    const profile = profiles[plan];
    if (finish.disabled || !validPersonal(profile) || !catalog.getProgress(profile.selected, plan).ready) return;
    profile.residenceArea = residenceArea.value = directory.getArea(profile.residenceArea);
    const contact = { email: profile.email.toLowerCase(), phone: info.phoneNumber(profile.phone) };
    if (inviteCode) {
      const result = wallet.recordReferral(inviteCode, contact, info.publicData(profile, catalog));
      if (!result.ok) {
        renderProgress(result.message);
        return;
      }
      invitedMember = result.memberId;
      profile.saved = true;
      renderProgress("Đã hoàn thành hồ sơ mẫu. Bạn nhận " + result.welcome +
        " Hạt chào làng. Người giới thiệu nhận " + result.amount + " Hạt Lành.");
      return;
    }
    profile.saved = true;
    if (persist()) {
      const result = wallet.recordProfile(info.isUploaded(profile.avatar) && profile.photoConfirmed, contact, plan);
      if (!result.ok) {
        renderProgress("Đã lưu hồ sơ. Chưa cập nhật được Ví Hạt, vui lòng thử lưu lại.");
        return;
      }
      if (!info.savePublic(plan, profile, catalog, result.memberId)) {
        renderProgress("Đã lưu hồ sơ. Chưa tạo được bản xem công khai.");
        return;
      }
      const rewards = [
        result.amount && "Nhận " + result.amount + " Hạt chào làng.",
        result.photoBonus && "Nhận 50 Hạt Lành cho ảnh chính chủ."
      ].filter(Boolean);
      renderProgress(["Đã lưu hồ sơ thử nghiệm.", ...rewards].join(" "));
      window.dispatchEvent(new Event("village-profile-saved"));
    } else {
      profile.saved = false;
      renderProgress("Trình duyệt không cho phép lưu hồ sơ thử nghiệm.");
    }
  });

  if (inviteCode) {
    get("editor-title").textContent = "Tham gia qua lời mời";
    const invite = get("invite-registration");
    invite.textContent = "Mã giới thiệu " + inviteCode + " · Đăng ký thử bằng email và số Zalo mẫu.";
    invite.hidden = false;
    document.querySelector(".account-picker").hidden = true;
  }
  render();
})();
