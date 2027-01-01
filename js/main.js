var contactnameInput = document.getElementById("fullName");
var phoneNumInput = document.getElementById("phoneNumber");
var EmailAddressInput = document.getElementById("emailAddress");
var AddressInput = document.getElementById("address");
var ImageInput = document.getElementById("photoInput");
var RelationChoose = document.getElementById("group");
var notesInput = document.getElementById("notes");
var FavoriteCheck = document.getElementById("isFavorite");
var EmergencyCheck = document.getElementById("isEmergency");
var dataELM = document.getElementById("rowData");
var counting = document.getElementById("contactsCount");
var allcontacts = document.getElementById("totalContacts");
var favcounts = document.getElementById("favoritesCount");
var emgcounts = document.getElementById("emergencyCount");
var FavoriteList = document.getElementById("favoritesList");
var EmgList = document.getElementById("emergencyList");
var editIndex;
var searchINP = document.getElementById("searchInput");
var currentImage = "";

var contactList = [];
if (localStorage.getItem("contactList") != null) {
  contactList = JSON.parse(localStorage.getItem("contactList"));
}

if (ImageInput) {
  ImageInput.addEventListener("change", function () {
    var file = ImageInput.files[0];
    if (!file) return;

    var reader = new FileReader();
    reader.onload = function () {
      currentImage = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

displayContactList();
updateStats();
displaySideBarLists();

function AddContact() {
  if (ContactExists(phoneNumInput.value)) {
    return;
  }
  var nameIsValid = Validation(contactnameInput, /^[A-Z][a-z A-Z]{3,30}$/);
  if (!nameIsValid) {
    return;
  }
  var numberIsValid = Validation(phoneNumInput, /(^01[0125]\d{8}$)/);
  if (!numberIsValid) {
    return;
  }
  var isemailValid = Validation(EmailAddressInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  if (!isemailValid) {
    return;
  }
  var isAddressValid = Validation(AddressInput, /^[A-Za-z0-9\s,'-]*$/);
  if (!isAddressValid) {
    return;
  }

  var contact = {
    name: contactnameInput.value,
    Number: phoneNumInput.value,
    Email: EmailAddressInput.value,
    Address: AddressInput.value,
    relation: RelationChoose.value,
    notes: notesInput.value,
    isFavorite: FavoriteCheck.checked,
    isEmergency: EmergencyCheck.checked,
    image: currentImage
  };

  contactList.push(contact);

  localStorage.setItem("contactList", JSON.stringify(contactList));
  Clearform();
  closeform();
  updateStats();
  displaySideBarLists();
  displayContactList();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact Added Succesfully.",
    timer: 1400,
    showConfirmButton: false
  });
}

function closeform() {
  var modalElement = document.getElementById("addContactModal");
  if (!modalElement) return;

  var modalInstance = bootstrap.Modal.getInstance(modalElement);
  if (modalInstance) {
    modalInstance.hide();
  } else {
    new bootstrap.Modal(modalElement).hide();
  }

  modalElement.classList.remove("show");
  modalElement.style.display = "none";
  modalElement.setAttribute("aria-hidden", "true");
  modalElement.removeAttribute("aria-modal");
  document.body.classList.remove("modal-open");
  document.body.style.removeProperty("overflow");
  document.body.style.removeProperty("padding-right");

  var backdrops = document.querySelectorAll(".modal-backdrop");
  for (var i = 0; i < backdrops.length; i++) {
    backdrops[i].remove();
  }
}

function Clearform() {
  contactnameInput.value = "";
  phoneNumInput.value = "";
  EmailAddressInput.value = "";
  AddressInput.value = "";
  RelationChoose.value = "";
  notesInput.value = "";
  FavoriteCheck.checked = false;
  EmergencyCheck.checked = false;
  currentImage = "";
  if (ImageInput) {
    ImageInput.value = "";
  }
}

function getActiveClass(value) {
  if (value == true) {
    return "active";
  } else {
    return "";
  }
}

function getIconClass(value, iconName) {
  if (value == true) {
    return "fas fa-" + iconName;
  } else {
    return "far fa-" + iconName;
  }
}

function toggleContactFlag(index, field) {
  if (!contactList[index]) return;

  contactList[index][field] = !contactList[index][field];
  localStorage.setItem("contactList", JSON.stringify(contactList));
  displayContactList();
  updateStats();
  displaySideBarLists();
}

function displayContactList(list) {
  if (!list) {
    list = contactList;
  }
  if (list.length == 0) {
    dataELM.innerHTML = '<p class="alert alert-danger text-center">No contacts found</p>';
    return;
  }

  var cartona = "";
  for (let i = 0; i < list.length; i++) {
    cartona += `
      <div class="col-md-6">
        <div class="contact-card">
          <div class="contact-header">
            <div class="contact-avatar">
              ${renderAvatar(list[i], "w-100 h-100 rounded-4", "contact-initials", "object-fit: cover;")}
            </div>
            <div class="contact-info">
              <h4>${list[i].name}</h4>
            </div>
          </div>
          <div class="contact-details">
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${list[i].Number}</span>
            </div>
            <div class="contact-detail email">
              <i class="fas fa-envelope"></i>
              <span>${list[i].Email}</span>
            </div>
            <div class="contact-detail address">
              <i class="fas fa-map-marker-alt"></i>
              <span>${list[i].Address}</span>
            </div>
          </div>
          <div class="contact-tags">
            <span class="tag other">${list[i].relation || "Other"}</span>
          </div>
          <div class="contact-actions">
            <button class="contact-action call" title="Call">
              <i class="fas fa-phone"></i>
            </button>
            <button class="contact-action email" title="Email">
              <i class="fas fa-envelope"></i>
            </button>
            <button
              class="contact-action favorite ${getActiveClass(list[i].isFavorite)}"
              title="Favorite"
              onclick="toggleContactFlag(${i}, 'isFavorite')"
            >
              <i class="${getIconClass(list[i].isFavorite, 'star')}"></i>
            </button>
            <button
              class="contact-action emergency ${getActiveClass(list[i].isEmergency)}"
              title="Emergency"
              onclick="toggleContactFlag(${i}, 'isEmergency')"
            >
              <i class="${getIconClass(list[i].isEmergency, 'heart')}"></i>
            </button>
            <button class="contact-action" title="Edit" onclick="openEditModal(${i})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="contact-action delete" title="Delete" onclick="deleteContact(${i})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  dataELM.innerHTML = cartona;
}

function updateStats() {
  if (allcontacts) allcontacts.textContent = contactList.length;
  if (counting) counting.textContent = contactList.length;
  if (favcounts) favcounts.textContent = contactList.filter(c => Boolean(c.isFavorite)).length;
  if (emgcounts) emgcounts.textContent = contactList.filter(c => Boolean(c.isEmergency)).length;
}

function deleteContact(contactIndex) {
  Swal.fire({
    title: "Are you sure you want to delete ?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes",
    cancelButtonText: "No"
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(contactIndex, 1);
      localStorage.setItem("contactList", JSON.stringify(contactList));
      updateStats();
      displaySideBarLists();
      displayContactList();
    }
  });
}

function displaySideBarLists() {
  var favContacts = contactList.filter(c => c.isFavorite);
  var emgContacts = contactList.filter(c => c.isEmergency);

  if (favContacts.length == 0) {
    FavoriteList.innerHTML = "<p>There is no Favorites</p>";
  } else {
    var favLista = "";
    for (let i = 0; i < favContacts.length; i++) {
      favLista += `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar" style="background: #3b82f6">
            ${renderAvatar(favContacts[i], "w-100 h-100", "contact-initials", "object-fit: cover;")}
          </div>
          <div class="sidebar-contact-info">
            <h5>${favContacts[i].name}</h5>
            <p>${favContacts[i].Number}</p>
          </div>
          <button class="sidebar-call-btn favorites-call">
            <i class="fas fa-phone"></i>
          </button>
        </div>
      `;
    }
    FavoriteList.innerHTML = favLista;
  }

  if (emgContacts.length == 0) {
    EmgList.innerHTML = "<p>There is no Emg</p>";
  } else {
    var emgLista = "";
    for (let i = 0; i < emgContacts.length; i++) {
      emgLista += `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar" style="background: #3b82f6">
            ${renderAvatar(emgContacts[i], "w-100 h-100", "contact-initials", "object-fit: cover;")}
          </div>
          <div class="sidebar-contact-info">
            <h5>${emgContacts[i].name}</h5>
            <p>${emgContacts[i].Number}</p>
          </div>
          <button class="sidebar-call-btn favorites-call">
            <i class="fas fa-phone"></i>
          </button>
        </div>
      `;
    }
    EmgList.innerHTML = emgLista;
  }
}

function initials(name) {
  if (!name) return "";
  var parts = name.trim().split(" ");
  var firstLetter = parts[0] ? parts[0][0] : "";
  var secondLetter = parts.length > 1 && parts[1] ? parts[1][0] : "";
  return (firstLetter + secondLetter).toUpperCase();
}

function openEditModal(i) {
  editIndex = i;
  var item = contactList[i];

  contactnameInput.value = item.name || "";
  phoneNumInput.value = item.Number || "";
  EmailAddressInput.value = item.Email || "";
  AddressInput.value = item.Address || "";
  RelationChoose.value = item.relation || "";
  notesInput.value = item.notes || "";
  FavoriteCheck.checked = Boolean(item.isFavorite);
  EmergencyCheck.checked = Boolean(item.isEmergency);
  currentImage = item.image || "";
  if (ImageInput) {
    ImageInput.value = "";
  }

  document.getElementById("ModalTitle").textContent = "Edit Contact";

  var modalElement = document.getElementById("addContactModal");
  bootstrap.Modal.getOrCreateInstance(modalElement).show();
  toggleAction();
}

function UpdateContact() {
  var nameIsValid = Validation(contactnameInput, /^[A-Z][a-z A-Z]{3,30}$/);
  if (!nameIsValid) {
    return;
  }
  var numberIsValid = Validation(phoneNumInput, /(^01[0125]\d{8}$)/);
  if (!numberIsValid) {
    return;
  }
  var isemailValid = Validation(EmailAddressInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  if (!isemailValid) {
    return;
  }
  var isAddressValid = Validation(AddressInput, /^[A-Za-z0-9\s,'-]*$/);
  if (!isAddressValid) {
    return;
  }
  if (contactList[editIndex] == null) return;
  if (ContactExists(phoneNumInput.value, editIndex)) {
    return;
  }

  contactList[editIndex].name = contactnameInput.value;
  contactList[editIndex].Number = phoneNumInput.value;
  contactList[editIndex].Email = EmailAddressInput.value;
  contactList[editIndex].Address = AddressInput.value;
  contactList[editIndex].relation = RelationChoose.value;
  contactList[editIndex].notes = notesInput.value;
  contactList[editIndex].isFavorite = FavoriteCheck.checked;
  contactList[editIndex].isEmergency = EmergencyCheck.checked;
  contactList[editIndex].image = currentImage;

  localStorage.setItem("contactList", JSON.stringify(contactList));
  Clearform();
  document.getElementById("ModalTitle").textContent = "Add New Contact";
  toggleAction();
  closeform();
  updateStats();
  displaySideBarLists();
  displayContactList();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact Edit Successfully.",
    timer: 1400,
    showConfirmButton: false
  });
}

function toggleAction() {
  var AddBtn = document.getElementById("saveContactBtn");
  var UpdateBtn = document.getElementById("updateContactBtn");

  if (document.getElementById("ModalTitle").textContent == "Edit Contact") {
    AddBtn.classList.add("d-none");
    UpdateBtn.classList.remove("d-none");
  } else {
    AddBtn.classList.remove("d-none");
    UpdateBtn.classList.add("d-none");
  }
}

function searchByName() {
  var term = searchINP.value;

  if (!term) {
    term = "";
  }

  var result = [];
  for (let i = 0; i < contactList.length; i++) {
    if (contactList[i].name.toLowerCase().trim().includes(term.toLowerCase().trim())) {
      result.push(contactList[i]);
    }
  }

  displayContactList(result);
}

function Validation(inputELM, pattern) {
  inputELM.classList.remove("is-invalid");
  var uservalue = inputELM.value;
  var isMatched = pattern.test(uservalue);
  if (!isMatched) {
    inputELM.classList.add("is-invalid");
    return false;
  }

  return true;
}

function ContactExists(number, ignoreIndex) {
  for (let i = 0; i < contactList.length; i++) {
    if (i === ignoreIndex) continue;
    if (contactList[i].Number === number) {
      Swal.fire({
        icon: "error",
        title: "can't add contact",
        text: "Contact with this number already exists.",
        timer: 1400,
        showConfirmButton: false
      });
      return true;
    }
  }
  return false;
}

function renderAvatar(contact, imgClass, textClass, extraStyle) {
  var name = contact && contact.name ? contact.name : "";
  var image = contact && contact.image ? contact.image.trim() : "";
  if (image) {
    return `<img src="${image}" class="${imgClass}" style="${extraStyle}">`;
  }
  return `<div class="${textClass}">${initials(name)}</div>`;
}
