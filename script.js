

function goToPage(page) {
  window.location.href = page;
}




document.addEventListener("DOMContentLoaded", () => {

  const signupForm = document.getElementById("signupForm");

  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();

      let userID = signupForm.userid.value.trim();
      let password = signupForm.password.value.trim();

      const pattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\W).{6,}$/;

      if (!pattern.test(password)) {
        alert("Password must contain:\n✓ At least 6 characters\n✓ Uppercase letter\n✓ Lowercase letter\n✓ Special character");
        return;
      }

      // Save user details to localStorage
      localStorage.setItem("cineplex_userid", userID);
      localStorage.setItem("cineplex_password", password);

      alert("Signup Successful! Now login to continue.");
      window.location.href = "login.html";
    });
  }



  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      let inputUserID = loginForm.userid.value.trim();
      let inputPassword = loginForm.password.value.trim();

      let savedUserID = localStorage.getItem("cineplex_userid");
      let savedPassword = localStorage.getItem("cineplex_password");

      if (!savedUserID || !savedPassword) {
        alert("No account found! Please sign up first.");
        window.location.href = "signup.html";
        return;
      }

      if (inputUserID === savedUserID && inputPassword === savedPassword) {
        alert("Login Successful! Welcome to Cineplex.");
        window.location.href = "main.html";
      } else {
        alert("Incorrect UserID or Password! Try again.");
      }
    });
  }


 

  let slides = document.querySelectorAll(".slide");
  let dots = document.querySelectorAll(".dot");
  let slideIndex = 0;

  function showSlide(n) {
    slides.forEach(slide => slide.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));

    slides[n].classList.add("active");
    dots[n].classList.add("active");

    slideIndex = n;
  }

  window.autoSlide = function () {
    slideIndex++;
    if (slideIndex >= slides.length) slideIndex = 0;
    showSlide(slideIndex);
  };

  if (slides.length > 0) {
    setInterval(autoSlide, 4000);
  }

  window.currentSlide = function (n) {
    showSlide(n);
  };



  window.openTab = function (tabName) {
    let tabs = document.querySelectorAll(".tab");
    let rows = document.querySelectorAll(".movies-row");

    tabs.forEach(t => t.classList.remove("active"));
    rows.forEach(r => r.classList.remove("active"));

    event.target.classList.add("active");
    document.getElementById(tabName).classList.add("active");
  };

});



/* SHOWTIME: simple selector toggler (static HTML blocks) */
function switchHallBlocks() {
  const sel = document.getElementById('hallSelect');
  if(!sel) return;
  const val = sel.value;
  document.querySelectorAll('.hall-block').forEach(b => {
    b.style.display = 'none';
  });
  const el = document.getElementById(val + '-block');
  if(el) el.style.display = 'flex';
}

/* ensure triggers if user changed before script loads */
document.addEventListener('DOMContentLoaded', () => {
  const sel = document.getElementById('hallSelect');
  if(sel) {
    sel.addEventListener('change', switchHallBlocks);
    // initial call
    switchHallBlocks();
  }
});




/* ================= BUY / SEAT / PAYMENT LOGIC (append to script.js) ================= */

// --- state ---
const BUY_STATE = {
  hall: 'bashundhara',
  date: null,
  movie: null,
  time: null,
  seatType: null,
  unitPrice: 0,
  qty: 0,
  selectedSeats: []
};

// quick demo data (dates + movies per hall)
const BUY_DATA = {
  bashundhara: {
    dates: ['6 Dec 2025','7 Dec 2025','8 Dec 2025'],
    movies: [
      {id:'m1', title:'The Conjuring', img:'images/movie1.jpg', times:['11:00 AM','01:50 PM','04:30 PM','07:10 PM']},
      {id:'m2', title:'Predator: Badlands', img:'images/movie2.jpg', times:['12:00 PM','03:00 PM','06:00 PM']}
    ]
  },
  dhanmondi: {
    dates: ['6 Dec 2025','7 Dec 2025'],
    movies: [
      {id:'m3', title:'Avatar 3', img:'images/movie3.jpg', times:['10:30 AM','01:30 PM','04:30 PM']}
    ]
  },
  uttara:{
    dates:['6 Dec 2025'],
    movies:[
      {id:'m4', title:'Jawan 2', img:'images/movie4.jpg', times:['11:15 AM','02:15 PM','05:15 PM']}
    ]
  }
};

// --- helper to render date/movie/time lists ---
function renderBuyLists() {
  const hall = BUY_STATE.hall;
  const data = BUY_DATA[hall];

  // dates
  const dateList = document.getElementById('dateList');
  dateList.innerHTML = '';
  data.dates.forEach(d=>{
    const el = document.createElement('div');
    el.className='date-pill';
    el.textContent = d;
    el.addEventListener('click', ()=> {
      document.querySelectorAll('.date-pill').forEach(x=>x.classList.remove('active'));
      el.classList.add('active');
      BUY_STATE.date = d;
    });
    dateList.appendChild(el);
  });

  // movies
  const movieList = document.getElementById('movieList');
  movieList.innerHTML = '';
  data.movies.forEach(m=>{
    const item = document.createElement('div');
    item.className='movie-item';
    item.innerHTML = `<img src="${m.img}" alt="${m.title}"><p>${m.title}</p>`;
    item.addEventListener('click', ()=> {
      document.querySelectorAll('.movie-item').forEach(x=>x.classList.remove('active'));
      item.classList.add('active');
      BUY_STATE.movie = m;
      renderTimeList(m.times);
    });
    movieList.appendChild(item);
  });

  // reset time list & selections
  document.getElementById('timeList').innerHTML = '';
  BUY_STATE.date = null;
  BUY_STATE.movie = null;
  BUY_STATE.time = null;
  updateSummary();
}

function renderTimeList(times) {
  const timeList = document.getElementById('timeList');
  timeList.innerHTML = '';
  times.forEach(t=>{
    const el = document.createElement('div');
    el.className='time-pill';
    el.textContent = t;
    el.addEventListener('click', ()=>{
      document.querySelectorAll('.time-pill').forEach(x=>x.classList.remove('active'));
      el.classList.add('active');
      BUY_STATE.time = t;
    });
    timeList.appendChild(el);
  });
}

// --- price selection & qty
document.addEventListener('click', (e)=>{
  if(e.target.classList.contains('price-btn')){
    document.querySelectorAll('.price-btn').forEach(b=>b.classList.remove('active'));
    e.target.classList.add('active');
    BUY_STATE.seatType = e.target.dataset.type;
    BUY_STATE.unitPrice = parseInt(e.target.dataset.price,10);
    updateSummary();
  }
});

const qtyMinus = document.getElementById('qtyMinus');
const qtyPlus = document.getElementById('qtyPlus');
const qtyNumber = document.getElementById('qtyNumber');

if(qtyMinus && qtyPlus && qtyNumber){
  qtyMinus.addEventListener('click', ()=>{
    if(BUY_STATE.qty>0) BUY_STATE.qty--;
    updateSummary();
  });
  qtyPlus.addEventListener('click', ()=>{
    if(BUY_STATE.qty<10) BUY_STATE.qty++;
    updateSummary();
  });
}

function updateSummary(){
  document.getElementById('summaryType').textContent = BUY_STATE.seatType || '--';
  document.getElementById('summaryUnit').textContent = BUY_STATE.unitPrice || '--';
  document.getElementById('summaryQty').textContent = BUY_STATE.qty || 0;
  document.getElementById('summaryTotal').textContent = (BUY_STATE.unitPrice * BUY_STATE.qty) || 0;

  // enable/disable choose seats
  const btn = document.getElementById('openSeatMapBtn');
  if(BUY_STATE.qty>0 && BUY_STATE.unitPrice>0) btn.disabled = false;
  else btn.disabled = true;
}

// --- seat grid generation and selection
function openSeatPanel(){
  const panel = document.getElementById('seatPanel');
  panel.setAttribute('aria-hidden','false');

  const seatGrid = document.getElementById('seatGrid');
  seatGrid.innerHTML = '';

  // demo: 8 rows x 12 cols
  const rows = 8, cols = 12;
  // keep track of pre-taken seats (random demo)
  const taken = ['A3','A4','B6','C7','D1','F10'];

  for(let r=0;r<rows;r++){
    const rowLetter = String.fromCharCode(65 + r); // A, B, C...
    for(let c=1;c<=cols;c++){
      const id = rowLetter + c;
      const s = document.createElement('div');
      s.className='seat';
      s.textContent = id;
      if(taken.includes(id)) s.classList.add('taken');
      s.addEventListener('click', ()=>{
        if(s.classList.contains('taken')) return;
        // allow selection up to qty
        if(s.classList.contains('selected')){
          s.classList.remove('selected');
          BUY_STATE.selectedSeats = BUY_STATE.selectedSeats.filter(x=>x!==id);
        } else {
          if(BUY_STATE.selectedSeats.length < BUY_STATE.qty){
            s.classList.add('selected');
            BUY_STATE.selectedSeats.push(id);
          } else {
            alert('You already selected max seats for your quantity');
          }
        }
        document.getElementById('selectedSeatsText').textContent = BUY_STATE.selectedSeats.join(', ') || '—';
        document.getElementById('payNowBtn').disabled = BUY_STATE.selectedSeats.length !== BUY_STATE.qty;
      });
      seatGrid.appendChild(s);
    }
  }
}

function closeSeatPanel(){
  const panel = document.getElementById('seatPanel');
  panel.setAttribute('aria-hidden','true');
}

// attach button handlers
document.addEventListener('DOMContentLoaded', ()=>{
  // initial render for BUY lists
  const hallSel = document.getElementById('buyHallSelect');
  if(hallSel){
    hallSel.addEventListener('change', ()=> {
      BUY_STATE.hall = hallSel.value;
      renderBuyLists();
    });
    // initial load
    BUY_STATE.hall = hallSel.value;
    renderBuyLists();
  }

  const openSeatMapBtn = document.getElementById('openSeatMapBtn');
  if(openSeatMapBtn){
    openSeatMapBtn.addEventListener('click', ()=>{
      if(BUY_STATE.qty>0 && BUY_STATE.unitPrice>0){
        openSeatPanel();
      } else {
        alert('Choose price type and quantity first');
      }
    });
  }

  const payNowBtn = document.getElementById('payNowBtn');
  if(payNowBtn){
    payNowBtn.addEventListener('click', ()=>{
      // Pass summary via localStorage so payment page can read
      localStorage.setItem('checkout', JSON.stringify({
        hall: BUY_STATE.hall,
        date: BUY_STATE.date,
        movie: BUY_STATE.movie ? BUY_STATE.movie.title : null,
        time: BUY_STATE.time,
        type: BUY_STATE.seatType,
        unit: BUY_STATE.unitPrice,
        qty: BUY_STATE.qty,
        seats: BUY_STATE.selectedSeats,
        total: (BUY_STATE.unitPrice * BUY_STATE.qty)
      }));
      // redirect to payment page
      window.location.href = 'payment.html';
    });
  }
});

// --- PAYMENT PAGE INTERACTIONS (on payment.html)
document.addEventListener('DOMContentLoaded', ()=>{
  // if on payment page
  const payDetail = document.getElementById('payDetail');
  const payOpts = document.querySelectorAll('.pay-opt');
  if(payOpts.length){
    payOpts.forEach(btn=>{
      btn.addEventListener('click', ()=>{
        payOpts.forEach(x=>x.classList.remove('active'));
        btn.classList.add('active');
        const method = btn.dataset.method;
        // mapping: for demo show a number and a small form
        const numbers = {
          bkash: '017XXXXXXXX (Bkash A/C)',
          rocket: '018YYYYYYYY (Rocket A/C)',
          nagad: '019ZZZZZZZZ (Nagad A/C)',
          bank: 'Account No: 123456789, Bank XYZ'
        };
        payDetail.innerHTML = `
          <h4>Send payment via <strong>${method.toUpperCase()}</strong></h4>
          <p>Please send <strong>BDT</strong> to: <code>${numbers[method]}</code></p>
          <p>After sending, fill this form:</p>
          <form id="payConfirmForm">
            <label>Sender Number: </label><input name="sender" placeholder="eg: 017xxxxxxx" required><br>
            <label>Reference (trx id): </label><input name="ref" placeholder="Transaction reference" required>
            <div style="margin-top:10px;">
              <button type="submit" class="glow-btn">Submit Payment</button>
            </div>
          </form>
        `;
        // attach submit handler
        const f = document.getElementById('payConfirmForm');
        if(f){
          f.addEventListener('submit', (ev)=>{
            ev.preventDefault();
            const formData = new FormData(f);
            alert('Payment submitted.\nSender: ' + formData.get('sender') + '\nRef: ' + formData.get('ref') + '\nThank you!');
            // For demo, clear localStorage checkout
            localStorage.removeItem('checkout');
            // redirect to main page or ticket confirmation page
            window.location.href = 'main.html';
          });
        }
      });
    });
  }

  // show checkout info if exists
  const checkout = localStorage.getItem('checkout');
  if(checkout && document.querySelector('.pay-detail')){
    const c = JSON.parse(checkout);
    const summary = `
      <div>
        <p><strong>Hall:</strong> ${c.hall}</p>
        <p><strong>Movie:</strong> ${c.movie}</p>
        <p><strong>Date:</strong> ${c.date}</p>
        <p><strong>Time:</strong> ${c.time}</p>
        <p><strong>Seats:</strong> ${c.seats.join(', ')}</p>
        <p><strong>Total:</strong> BDT ${c.total}</p>
      </div>
      <hr style="margin:12px 0;">
    `;
    payDetail.innerHTML = summary + payDetail.innerHTML;
  }
});

