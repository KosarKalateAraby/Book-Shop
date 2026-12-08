"use strict";

// -----------------------------variables
//Delete modal component
const modalContent = document.querySelector("#modalContent");
const ModalCancelBtn = document.querySelector("#ModalCancelBtn");
const ModalDeleteBtn = document.querySelector("#ModalDeleteBtn");
const DeleteBookBtn = document.querySelector(".DeleteBookBtn");

//Confirm modal component
const ConfirmModal = document.querySelector("#ConfirmModal");
const ModalText = document.querySelector("#ModalText");
const ConfirmBtn = document.querySelector("#ConfirmBtn");
const ConfirmCancelBtn = document.querySelector("#ConfirmCancelBtn");

//Add new Book component
const CreatNewBook = document.querySelector("#CreatNewBook");
const AddBookbtn = document.querySelector("#AddBookbtn");
const CancelNewBookBtn = document.querySelector("#CancelNewBookBtn");
const NewBookForm = document.querySelector("#NewBookForm");

//Edit Book component
const EditBook = document.querySelector("#EditBook");
const EditBookBtn = document.querySelector(".EditBookBtn");
const CancelEditBookBtn = document.querySelector("#CancelEditBookBtn");
const EditBookForm = document.querySelector("#EditBookForm");

//Register Pgae
const RegisterForm = document.querySelector("#RegisterForm");

//LogIn Page
const LoginForm = document.querySelector("#LoginForm");

//Book List Table
const BookListTable = document.querySelector("#BookListTable");
const BookListBody = document.querySelector("#BookListBody");

//Pagination
const Pagination = document.querySelector("#Pagination");
let currentPageGlobal = 1;

// ----------------------------- functions

//function fot Open/Close modals and Boxs for Static elements
const OpenClose = function (ClickBtn, Box, CancelBtn, Form) {
  ClickBtn.addEventListener("click", function () {
    Box.classList.add("open");
  });
  CancelBtn.addEventListener("click", function (e) {
    e.preventDefault();
    Box.classList.remove("open");
  });
  Box.addEventListener("click", function (e) {
    if (e.target === Box) {
      e.preventDefault();
      Form.reset();
      Box.classList.remove("open");
    }
  });
};

//function fot Open/Close modals and Boxs for Dynamic elements
const OpenCloseD = function (modal, CancelBtn) {
  CancelBtn.addEventListener("click", function (e) {
    e.preventDefault();
    modal.classList.remove("open");
  });
  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      e.preventDefault();
      modal.classList.remove("open");
    }
  });
};

//function fot Open/Close Confirm modals
const OpenConfirmModal = function (Message) {
  return new Promise((resolve) => {
    ModalText.textContent = Message;
    ConfirmModal.classList.add("open");

    const close = () => ConfirmModal.classList.remove("open");

    ConfirmBtn.onclick = () => {
      close();
      resolve(true);
    };
    ConfirmCancelBtn.onclick = () => {
      close();
      resolve(false);
    };
  });
};

//Register Func
async function Register(username, password) {
  const response = await fetch("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (response.ok) {
    alert("ثبت‌نام با موفقیت انجام شد!");
    window.location.href = "/login.html";
  } else {
    alert("این حساب قبلا ساخته شده است. لطفا وارد صفحه ورود شوید!");
    return;
  }
}

//LogIn Func
async function LogIn(username, password) {
  const response = await fetch("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    alert("خطا در ورود");
    return;
  }

  const data = await response.json();
  document.cookie = `token=${data.token}; path=/; max-age=3600; SameSite=Lax`;
  alert("ورود با موفقیت انجام شد!");
  window.location.href = "index.html";
}

//Get Token From Cookies
const getToken = () => {
  const match = document.cookie.match(/(^| )token=([^;]+)/); //It s RegEx
  return match ? match[2] : null;
};

//Render Book List Func
async function RenderBooks(BookList) {
  BookListBody.innerHTML = "";

  if (!BookList) {
    BookListBody.insertAdjacentHTML(
      "beforeend",
      `
      <tr class="text-right">
        <td class="px-10 py-3 text-red-600 text-sm font-medium">هیچ کتابی برای نمایش وجود ندارد!</td>
      </tr>

      `
    );
  }

  BookList.forEach((el) => {
    const html = `
          <tr class="text-right">
            <td class="px-10 py-3 text-xs font-light">${el.title}</td>
            <td class="px-10 py-3 text-xs font-light">${el.quantity}</td>
            <td class="px-10 py-3 text-xs font-light">${el.price} هزار تومان</td>
            <td class="BookId px-10 py-3 text-xs font-light whitespace-nowrap">${el.id}</td>
            <td
              class="flex items-center justify-end gap-3 px-10 py-3 text-xs font-light"
            >
              <img
                src="./assets/img/edit-icon.png"
                alt="edit icon"
                class="EditBookBtn w-5 h-5 hover:cursor-pointer"
              />
              <img
                src="./assets/img/delete-icon.png"
                alt="delete icon"
                class="DeleteBookBtn w-5 h-5 hover:cursor-pointer"
                data-id="${el.id}"
              />
            </td>
          </tr>
      `;

    BookListBody.insertAdjacentHTML("beforeend", html);
  });
}

//Render Pagination Func
function RenderPagination(currentPage, totalPages) {
  Pagination.innerHTML = "";

  if (currentPage < totalPages) {
    Pagination.insertAdjacentHTML(
      "beforeend",
      `
      <button class="PageBtn p-2 bg-[#8E51FF] rounded-xl text-white text-sm cursor-pointer hover:bg-[#7342cd]" data-page="${
        currentPage + 1
      }">→ صفحه ${currentPage + 1}</button>


    `
    );
  }

  if (currentPage > 1) {
    Pagination.insertAdjacentHTML(
      "beforeend",
      `
      <button class="PageBtn p-2 bg-[#8E51FF] rounded-xl text-white text-sm cursor-pointer hover:bg-[#7342cd]" data-page="${
        currentPage - 1
      }">صفحه ${currentPage - 1} ←</button>


    `
    );
  }
}

//Get Book List with pagimation and Books
async function GetBookList(page = 1, limit = 5) {
  const token = getToken();

  const response = await fetch(`/book?page=${page}&limit=${limit}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`, //send token
    },
  });

  const data = await response.json();
  const BooksList = await data.data;
  const totalPages = await data.totalPages;
  const currentPage = await data.page;

  currentPageGlobal = currentPage;

  RenderBooks(BooksList);
  RenderPagination(currentPage, totalPages);
}

//Add new Book Func
async function CreatNewBookFunc(token, title, summary, author, price, number) {
  const response = await fetch("/book", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`, //send token
    },
    body: JSON.stringify({
      title: title,
      summary: summary,
      author: author,
      price: Number(price),
      quantity: Number(number),
    }),
  });

  const data = await response.json();
  console.log(data);
  const BookId = await data.id;
  console.log(BookId);

  const response2 = await fetch(`/book/${BookId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`, //send token
    },
  });

  const data2 = await response2.json();
  console.log(data2);

  await GetBookList(currentPageGlobal, 5);
  CreatNewBook.classList.remove("open");
  NewBookForm.reset();
}

//Get Data For Edit Book Form Func
async function GetDataEditBook(id) {
  const token = getToken();

  const response = await fetch(`/book/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  //Set value
  document.querySelector("#EditBookName").value = data.title;
  document.querySelector("#EditBookAuthor").value = data.author;
  document.querySelector("#EditBookSummary").value = data.summary;
  document.querySelector("#EditBookNumber").value = data.quantity;
  document.querySelector("#EditBookPrice").value = data.price;

  //Save The Original Data for Compare
  EditBookForm.dataset.original = JSON.stringify({
    title: data.title,
    author: data.author,
    summary: data.summary,
    quantity: Number(data.quantity),
    price: Number(data.price),
  });

  console.log(EditBookForm.dataset.original);

  EditBook.classList.add("open");
}

//Update Book Info Func
async function UpdateBook(id, title, summary, author, price, number) {
  const token = getToken();

  const response = await fetch(`/book/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: title,
      summary: summary,
      author: author,
      price: Number(price),
      quantity: Number(number),
    }),
  });

  if (response.ok) {
    alert("اطلاعات کتاب با موفقیت آپدیت شد");
    EditBook.classList.remove("open");
  }

  const data = await response.json();
  console.log(data);

  GetBookList(currentPageGlobal, 5);
}

// ----------------------------- codes

//Open/Close modal
if (BookListTable && modalContent) {
  OpenCloseD(modalContent, ModalCancelBtn);
}

//edit book box
if (BookListTable && EditBook) {
  OpenCloseD(EditBook, CancelEditBookBtn);
}

//----------------------------- Register

if (RegisterForm) {
  RegisterForm.addEventListener("submit", function (e) {
    e.preventDefault();

    //value
    const username = document.querySelector("#UserName").value.trim();
    const password = document.querySelector("#UserPass").value;
    const RePassword = document.querySelector("#UserRePass").value;

    if (password !== RePassword) {
      alert("پسورد دوباره وارد شده، با پسورد شما مطابقت ندارد");
      return;
    }

    Register(username, password);
  });
}

//----------------------------- LogIn
if (LoginForm) {
  LoginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    //value
    const username = document.querySelector("#UserNameLogIn").value.trim();
    const password = document.querySelector("#UserPassLogIn").value;

    LogIn(username, password);
  });
}

//-------------------------- Control Redirects
document.addEventListener("DOMContentLoaded", function () {
  const token = getToken();

  if ((RegisterForm || LoginForm) && token) window.location.href = "index.html";

  if (!RegisterForm && !LoginForm && !token)
    window.location.href = "login.html";
});

//-------------------------- Show Books On table

if (BookListTable) {
  GetBookList();

  Pagination.addEventListener("click", function (e) {
    const btn = e.target.closest(".PageBtn");
    if (!btn) return;

    const page = Number(btn.dataset.page);

    currentPageGlobal = page;

    GetBookList(page, 5);
  });
}

//-------------------------- Add New Book

//add new book box
if (CreatNewBook && AddBookbtn) {
  OpenClose(AddBookbtn, CreatNewBook, CancelNewBookBtn, NewBookForm);

  NewBookForm.addEventListener("submit", function (e) {
    e.preventDefault();

    OpenConfirmModal("ایا از اضافه کردن کتاب مطمئن هستید؟").then((result) => {
      if (!result) return;

      const token = getToken();

      //value
      const NewBookName = document.querySelector("#NewBookName").value;
      const NewBookAuthor = document.querySelector("#NewBookAuthor").value;
      const NewBookSummary = document.querySelector("#NewBookSummary").value;
      const NewBookNumber = document.querySelector("#NewBookNumber").value;
      const NewBookPrice = document.querySelector("#NewBookPrice").value;

      if (NewBookForm) {
        CreatNewBookFunc(
          token,
          NewBookName,
          NewBookAuthor,
          NewBookSummary,
          NewBookPrice,
          NewBookNumber
        );
      }
    });
  });
}

//-------------------------- Get Data Edit Book Form from API

if (BookListTable) {
  BookListTable.addEventListener("click", function (e) {
    e.preventDefault();

    const EditBtn = e.target.closest(".EditBookBtn");
    if (EditBtn) {
      const row = EditBtn.closest("tr");
      const BookId = row.querySelector(".BookId").textContent.trim();
      EditBookForm.dataset.id = BookId;

      GetDataEditBook(BookId);
    }
  });
}

//-------------------------- Edit and Update Books

if (EditBookForm) {
  EditBookForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const EditBookName = document.querySelector("#EditBookName").value;
    const EditBookAuthor = document.querySelector("#EditBookAuthor").value;
    const EditBookSummary = document.querySelector("#EditBookSummary").value;
    const EditBookNumber = document.querySelector("#EditBookNumber").value;
    const EditBookPrice = document.querySelector("#EditBookPrice").value;
    const BookId = EditBookForm.dataset.id;

    //Compare Original Data Vs New Data
    const OriginalData = JSON.parse(EditBookForm.dataset.original);

    const NewData = {
      title: EditBookName,
      author: EditBookAuthor,
      summary: EditBookSummary,
      quantity: Number(EditBookNumber),
      price: Number(EditBookPrice),
    };

    const Changed = Object.keys(NewData).some(
      (key) => NewData[key] !== OriginalData[key]
    );

    if (!Changed) {
      alert("هیچ یک از اطلاعات تغییر نکرده‌اند!");
      return;
    }

    OpenConfirmModal("ایا از ویرایش اطلاعات کتاب اطمینان دارید؟").then(
      (result) => {
        if (!result) return;

        UpdateBook(
          BookId,
          EditBookName,
          EditBookSummary,
          EditBookAuthor,
          EditBookPrice,
          EditBookNumber
        );
      }
    );
  });
}

//-------------------------- Delete Books
// async function DeleteBook(id) {
//   try {
//     // console.log(id);
//     const token = getToken();
//     // console.log(token);

//     const response = await fetch(`/book/${id}`, {
//       method: "DELETE",
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//       credentials: "include",
//     });
//     console.log(response);

//     if (response.status === 204) {
//       console.log("کتاب با موفقیت حذف شد");
//       modalContent.classList.remove("open");
//       modalContent.dataset.id = "";
//       await GetBookList();
//     } else if (response.status === 404) {
//       console.log("کتاب پیدا نشد!");
//     } else {
//       console.log("خطای ناشناس:", response.status);
//     }
//   } catch (err) {
//     console.error("خطا در حذف کتاب:", err);
//   }
// }

// if (BookListTable) {
//   BookListTable.addEventListener("click", function (e) {
//     e.preventDefault();

//     const DeleteBtn = e.target.closest(".DeleteBookBtn");
//     // console.log(DeleteBtn);

//     if (DeleteBtn) {
//       const BookId = DeleteBtn.dataset.id?.trim();
//       // console.log(BookId);
//       modalContent.dataset.id = BookId;
//       // console.log(modalContent.dataset.id);

//       modalContent.classList.add("open");
//     }
//   });
// }

// if (modalContent) {
//   ModalDeleteBtn.addEventListener("click", function (e) {
//     e.preventDefault();

//     const ID = modalContent.dataset.id?.trim();
//     // console.log(ID);
//     DeleteBook(ID);
//   });
// }
