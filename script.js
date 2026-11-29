
const $ = id => document.getElementById(id);

const courses = [
 {id:1,title:"Python for Data Analysis",category:"Data",level:"Beginner",icon:"🐍",art:"green",duration:"8h 20m",lessons:4,instructor:"Aarav Mehta",description:"Learn Python, Pandas and data analysis through practical examples.",modules:["Python Fundamentals","Introduction to Pandas","Data Cleaning","Data Visualization"]},
 {id:2,title:"UI/UX Design Fundamentals",category:"Design",level:"Beginner",icon:"🎨",art:"purple",duration:"5h 10m",lessons:4,instructor:"Riya Sharma",description:"Discover user-centered design, wireframes and prototypes.",modules:["Design Thinking","Wireframing","Prototyping","Usability Testing"]},
 {id:3,title:"Web Development Essentials",category:"Development",level:"Intermediate",icon:"💻",art:"yellow",duration:"10h 40m",lessons:4,instructor:"Kabir Verma",description:"Learn HTML, CSS and JavaScript to build responsive websites.",modules:["HTML Basics","CSS Styling","JavaScript","Build a Project"]},
 {id:4,title:"SQL & Database Basics",category:"Data",level:"Beginner",icon:"🗄️",art:"blue",duration:"4h 45m",lessons:4,instructor:"Ananya Rao",description:"Learn database queries, joins and data management.",modules:["SQL Introduction","Filtering Data","SQL Joins","Aggregations"]},
 {id:5,title:"Project Management Basics",category:"Business",level:"Beginner",icon:"📋",art:"purple",duration:"3h 30m",lessons:4,instructor:"Dev Malhotra",description:"Understand planning, scheduling and project execution.",modules:["Project Lifecycle","Planning","Scheduling","Risk Management"]},
 {id:6,title:"Excel & Data Dashboards",category:"Data",level:"Beginner",icon:"📊",art:"green",duration:"6h 15m",lessons:4,instructor:"Aarav Mehta",description:"Transform spreadsheet data into useful dashboards.",modules:["Excel Basics","Formulas","Pivot Tables","Dashboards"]}
];

const questions = [
 {q:"Which language is commonly used for data analysis?",a:["HTML","Python","CSS","PHP"],correct:1},
 {q:"Which Python library is used for data manipulation?",a:["Pandas","React","Bootstrap","jQuery"],correct:0},
 {q:"What does CSV stand for?",a:["Computer Stored Values","Comma Separated Values","Code System Variables","Central Software Version"],correct:1},
 {q:"Which chart is useful for comparing categories?",a:["Bar chart","Audio chart","Text file","Folder"],correct:0}
];

let user = null;
let mode = "login";
let view = "dashboard";
let selectedCourse = 1;
let currentLesson = 0;
let quizAnswers = {};
let filter = "All";
let searchTerm = "";
let storage = JSON.parse(localStorage.getItem("sb_data") || "{}");

storage.users ||= [];
storage.progress ||= {};
storage.enrollments ||= {};
storage.completed ||= {};
storage.created ||= [];
storage.scores ||= {};

function save(){
 localStorage.setItem("sb_data",JSON.stringify(storage));
}
function toast(message){
 $("toast").textContent=message;
 $("toast").classList.add("show");
 setTimeout(()=>$("toast").classList.remove("show"),2500);
}

function showHome(){
 $("homePage").classList.remove("hidden");
 $("authPage").classList.add("hidden");
 $("appPage").classList.add("hidden");
 renderPublicCourses();
 window.scrollTo(0,0);
}

function showAuth(type){
 mode=type;
 $("homePage").classList.add("hidden");
 $("appPage").classList.add("hidden");
 $("authPage").classList.remove("hidden");
 $("loginTab").classList.toggle("active",type==="login");
 $("signupTab").classList.toggle("active",type==="signup");
 $("nameField").hidden=type==="login";
 $("roleField").hidden=type==="login";
 $("authTitle").textContent=type==="login"?"Welcome back!":"Create your account";
 $("authSubtitle").textContent=type==="login"?"Log in to continue your learning journey.":"Join SkillBridge and start learning today.";
 $("authSubmit").textContent=type==="login"?"Log in →":"Create account →";
 $("authSwitch").innerHTML=type==="login"?
 'New to SkillBridge? <a onclick="showAuth(\'signup\')">Create an account</a>':
 'Already registered? <a onclick="showAuth(\'login\')">Log in</a>';
 $("authError").textContent="";
 $("authForm").reset();
}

function togglePassword(){
 const p=$("password");
 p.type=p.type==="password"?"text":"password";
}

$("authForm").addEventListener("submit",e=>{
 e.preventDefault();
 const email=$("email").value.trim().toLowerCase();
 const password=$("password").value;
 const name=$("fullName").value.trim();
 $("authError").textContent="";

 if(password.length<6){
  $("authError").textContent="Password must contain at least 6 characters.";
  return;
 }

 if(mode==="signup"){
  if(name.length<2){
   $("authError").textContent="Please enter your full name.";
   return;
  }
  if(storage.users.some(u=>u.email===email)){
   $("authError").textContent="An account with this email already exists.";
   return;
  }
  const newUser={name,email,password,role:$("role").value};
  storage.users.push(newUser);
  save();
  user=newUser;
  enterApp();
  toast("Account created successfully!");
 }else{
  const found=storage.users.find(u=>u.email===email&&u.password===password);
  if(!found){
   $("authError").textContent="Invalid email or password. Please try again.";
   return;
  }
  user=found;
  enterApp();
  toast("Welcome back, "+user.name+"!");
 }
});

function enterApp(){
 $("homePage").classList.add("hidden");
 $("authPage").classList.add("hidden");
 $("appPage").classList.remove("hidden");

 $("profileName").textContent=user.name;
 $("profileRole").textContent=user.role==="student"?"Student":"Instructor";
 $("profileAvatar").textContent=user.name.charAt(0).toUpperCase();
 $("topGreeting").textContent="Hello, "+user.name.split(" ")[0];

 document.querySelectorAll(".student-only").forEach(el=>{
  el.classList.toggle("hidden",user.role!=="student");
 });
 document.querySelectorAll(".instructor-only").forEach(el=>{
  el.classList.toggle("hidden",user.role!=="instructor");
 });

 nav("dashboard");
}

function logout(){
 user=null;
 showHome();
 toast("You have logged out.");
}

function toggleSidebar(){
 $("sidebar").classList.toggle("open");
}

function nav(page){
 if(!user)return showAuth("login");

 if(user.role==="student"&&page==="instructor")return;
 if(user.role==="instructor"&&["mycourses","certificates"].includes(page))return;

 view=page;
 document.querySelectorAll(".side-link[data-view]").forEach(b=>{
  b.classList.toggle("active",b.dataset.view===page);
 });

 const titles={
  dashboard:"Learning Dashboard",
  marketplace:"Course Marketplace",
  mycourses:"My Learning",
  certificates:"My Certificates",
  instructor:"Instructor Dashboard"
 };

 $("pageTitle").textContent=titles[page]||"SkillBridge";
 $("pageCrumb").textContent=page.toUpperCase();
 $("sidebar").classList.remove("open");
 render();
}

function allCourses(){
 return [...courses,...storage.created];
}
function enrolled(){
 return storage.enrollments[user.email]||[];
}
function completed(){
 return storage.completed[user.email]||[];
}
function progress(id){
 return storage.progress[user.email]?.[id]||0;
}
function courseById(id){
 return allCourses().find(c=>c.id===Number(id));
}
function isDone(id){
 return completed().includes(Number(id));
}

function renderPublicCourses(){
 $("publicCourses").innerHTML=courses.slice(0,3).map(c=>`
  <article class="public-course">
   <div class="public-course-art ${c.art}">${c.icon}</div>
   <div class="public-course-body">
    <small>${c.category} · ${c.level}</small>
    <h3>${c.title}</h3>
    <p>${c.description}</p>
    <small>${c.duration} · ${c.lessons} modules</small>
   </div>
  </article>
 `).join("");
}

function courseCard(c){
 const joined=enrolled().includes(c.id);
 return `
 <article class="course-card">
  <div class="course-card-art ${c.art}">${c.icon}</div>
  <div class="course-card-body">
   <small>${c.category} · ${c.level}</small>
   <h3>${c.title}</h3>
   <p>${c.description}</p>
   <div class="card-meta"><span>◷ ${c.duration}</span><span>${c.lessons} modules</span></div>
   <button class="${joined?"secondary":"btn-primary"}" onclick="${joined?`openCourse(${c.id})`:`enroll(${c.id})`}">
    ${joined?"Continue Learning →":"Enroll for free"}
   </button>
  </div>
 </article>`;
}

function render(){
 if(view==="dashboard")renderDashboard();
 if(view==="marketplace")renderMarketplace();
 if(view==="mycourses")renderMyCourses();
 if(view==="certificates")renderCertificates();
 if(view==="instructor")renderInstructor();
}

function renderDashboard(){
 const list=allCourses().filter(c=>enrolled().includes(c.id));
 const done=completed().length;
 const avg=list.length?Math.round(list.reduce((a,c)=>a+progress(c.id),0)/list.length):0;

 if(user.role==="instructor"){
  renderInstructor();
  return;
 }

 $("appContent").innerHTML=`
 <div class="welcome">
  <div><span class="eyebrow">YOUR LEARNING SPACE</span>
   <h1>Good evening, ${user.name.split(" ")[0]} ✨</h1>
   <p>Every lesson takes you one step closer to your goals.</p>
  </div>
  <button class="btn-primary" onclick="nav('marketplace')">Explore Courses ↗</button>
 </div>

 <div class="stats">
  ${stat("Enrolled courses",list.length,"📚","Your learning journey")}
  ${stat("Completed courses",done,"🏆","Achievements unlocked")}
  ${stat("Overall progress",avg+"%","📈","Keep moving forward")}
  ${stat("Certificates",done,"🏅","Your accomplishments")}
 </div>

 <div class="dashboard-grid">
  <div>
   <div class="section-head"><h3>Continue learning</h3>
    <button onclick="nav('mycourses')">View all →</button></div>
   <div class="panel">
    <div class="course-list">
    ${list.length?list.map(c=>`
     <div class="course-row" onclick="openCourse(${c.id})">
      <div class="course-art ${c.art}">${c.icon}</div>
      <div class="course-info">
       <h4>${c.title}</h4>
       <small>${c.instructor} · ${c.duration}</small>
       <div class="progress"><span style="width:${progress(c.id)}%"></span></div>
       <small>${progress(c.id)}% completed</small>
      </div>
     </div>`).join(""):`<div class="empty">
      <div style="font-size:35px">📚</div>
      <h3>No courses yet</h3>
      <p>Explore the marketplace to begin learning.</p>
      <button class="btn-primary" onclick="nav('marketplace')">Explore courses</button>
     </div>`}
    </div>
   </div>
   <div class="section-head"><h3>Recommended courses</h3>
    <button onclick="nav('marketplace')">Browse →</button></div>
   <div class="course-grid">${allCourses().filter(c=>!enrolled().includes(c.id)).slice(0,2).map(courseCard).join("")}</div>
  </div>
  <div>
   <div class="section-head"><h3>Upcoming learning events</h3></div>
   <div class="panel">
    <div class="event"><small>WEBINAR · TODAY</small><h4>Data storytelling</h4><p>Learn to communicate insights using compelling visualizations.</p></div>
    <div class="event"><small>WORKSHOP · TOMORROW</small><h4>Design thinking</h4><p>Explore the foundations of user-centered design.</p></div>
    <div class="event"><small>TASK · FRIDAY</small><h4>Weekly learning review</h4><p>Review your goals and track your achievements.</p></div>
   </div>
  </div>
 </div>`;
}

function stat(label,value,icon,desc){
 return `<div class="stat"><div class="stat-icon">${icon}</div><small>${label}</small><h2>${value}</h2><p>${desc}</p></div>`;
}

function renderMarketplace(){
 const list=allCourses().filter(c=>
  (filter==="All"||c.category===filter)&&
  (c.title+" "+c.description).toLowerCase().includes(searchTerm.toLowerCase())
 );

 $("appContent").innerHTML=`
 <div class="welcome"><div><span class="eyebrow">EXPLORE AND DISCOVER</span>
 <h1>Find your next skill.</h1><p>Choose a course and start building your future.</p></div></div>
 <input class="search-input" placeholder="Search courses and skills..." value="${searchTerm.replace(/"/g,"&quot;")}" oninput="searchCourses(this.value)">
 <div class="filter-bar">
 ${["All","Data","Design","Development","Business"].map(f=>
 `<button class="filter-btn ${filter===f?"active":""}" onclick="setFilter('${f}')">${f}</button>`).join("")}
 </div>
 <div class="course-grid" id="marketGrid">
 ${list.length?list.map(courseCard).join(""):`<div class="empty">No courses found. Try another search.</div>`}
 </div>`;
}

function searchCourses(value){
 searchTerm=value;
 const grid=$("marketGrid");
 const list=allCourses().filter(c=>
  (filter==="All"||c.category===filter)&&
  (c.title+" "+c.description).toLowerCase().includes(value.toLowerCase())
 );
 grid.innerHTML=list.length?list.map(courseCard).join(""):`<div class="empty">No matching courses found.</div>`;
}

function setFilter(value){
 filter=value;
 renderMarketplace();
}

function enroll(id){
 id=Number(id);
 const list=enrolled();
 if(!list.includes(id))list.push(id);
 storage.enrollments[user.email]=list;
 storage.progress[user.email]||={};
 storage.progress[user.email][id]=0;
 save();
 toast("Successfully enrolled!");
 render();
}

function renderMyCourses(){
 const list=allCourses().filter(c=>enrolled().includes(c.id));
 $("appContent").innerHTML=`
 <div class="welcome"><div><span class="eyebrow">MY LEARNING</span>
 <h1>Your learning journey</h1><p>Pick up where you left off.</p></div>
 <button class="btn-primary" onclick="nav('marketplace')">+ Find courses</button></div>
 ${list.length?`<div class="course-grid">${list.map(courseCard).join("")}</div>`:
 `<div class="empty"><div style="font-size:40px">📖</div><h3>Your learning shelf is empty</h3><p>Enroll in a course to start learning.</p><button class="btn-primary" onclick="nav('marketplace')">Explore courses</button></div>`}`;
}

function openCourse(id){
 if(!enrolled().includes(Number(id))){
  toast("Enroll in this course first.");
  return;
 }
 selectedCourse=Number(id);
 currentLesson=Math.min(3,Math.floor(progress(id)/25));
 view="details";
 renderDetails();
}

function renderDetails(){
 const c=courseById(selectedCourse);
 $("pageTitle").textContent="Course Details";
 $("pageCrumb").textContent="LEARNING / COURSE";
 $("appContent").innerHTML=`
 <button class="secondary" onclick="nav('mycourses')">← My learning</button>
 <div class="welcome" style="margin-top:20px">
  <div><span class="eyebrow">${c.category} · ${c.level}</span>
   <h1>${c.icon} ${c.title}</h1><p>${c.description}</p>
   <small>Instructor: ${c.instructor} · ${c.duration}</small>
  </div>
 </div>
 <div class="lesson-layout">
  <div>
   <div class="video-box">
    <div><button onclick="playLesson()">▶</button>
     <p>Video Lesson ${currentLesson+1}</p>
     <small>${c.modules[currentLesson]}</small>
    </div>
   </div>
   <div class="panel" style="margin-top:15px">
    <h3>${c.modules[currentLesson]}</h3>
    <p style="font-size:12px;color:var(--muted)">Explore the lesson material, practise the concepts and mark this module complete when you are ready.</p>
    <button class="btn-primary" onclick="completeLesson()">Mark lesson complete ✓</button>
    <button class="secondary" onclick="startQuiz()">Take course quiz</button>
   </div>
  </div>
  <div class="panel">
   <h3>Course modules</h3>
   <div class="progress"><span style="width:${progress(c.id)}%"></span></div>
   <p style="font-size:11px;color:var(--muted)">${progress(c.id)}% course completed</p>
   <div class="lesson-list">
    ${c.modules.map((m,i)=>`<button class="${i===currentLesson?"active":""}" onclick="selectLesson(${i})">
    ${progress(c.id)>i*25?"✓":"○"} &nbsp; ${i+1}. ${m}</button>`).join("")}
   </div>
   <button class="btn-light full" style="margin-top:15px" onclick="startQuiz()">📝 Take quiz</button>
  </div>
 </div>`;
}

function playLesson(){
 toast("Demo video lesson opened. Connect a video URL for playback.");
}

function selectLesson(index){
 currentLesson=index;
 renderDetails();
}

function completeLesson(){
 const c=courseById(selectedCourse);
 const next=Math.min(100,Math.max(progress(c.id),(currentLesson+1)*25));
 storage.progress[user.email][c.id]=next;

 if(next===100&&!completed().includes(c.id)){
  storage.completed[user.email]||=[];
  storage.completed[user.email].push(c.id);
 }
 save();
 toast("Lesson progress saved!");
 renderDetails();
}

function startQuiz(){
 quizAnswers={};
 view="quiz";
 renderQuiz();
}

function renderQuiz(){
 $("pageTitle").textContent="Course Assessment";
 $("pageCrumb").textContent="LEARNING / QUIZ";
 $("appContent").innerHTML=`
 <div class="welcome"><div><span class="eyebrow">TEST YOUR KNOWLEDGE</span>
 <h1>Course Quiz</h1><p>Answer all questions to see your score.</p></div></div>
 <div class="panel" style="max-width:750px">
 ${questions.map((q,i)=>`
  <div style="margin-bottom:24px">
   <b style="font-size:13px">${i+1}. ${q.q}</b>
   ${q.a.map((a,j)=>`<button class="quiz-option ${quizAnswers[i]===j?"selected":""}" onclick="chooseAnswer(${i},${j})">${String.fromCharCode(65+j)}. ${a}</button>`).join("")}
  </div>`).join("")}
 <button class="btn-primary full" onclick="submitQuiz()">Submit quiz →</button>
 </div>`;
}

function chooseAnswer(q,a){
 quizAnswers[q]=a;
 renderQuiz();
}

function submitQuiz(){
 if(Object.keys(quizAnswers).length!==questions.length){
  toast("Please answer all questions.");
  return;
 }
 const score=questions.filter((q,i)=>quizAnswers[i]===q.correct).length;
 storage.scores[user.email]||={};
 storage.scores[user.email][selectedCourse]=score;
 if(score>=3){
  storage.progress[user.email][selectedCourse]=100;
  storage.completed[user.email]||=[];
  if(!completed().includes(selectedCourse))storage.completed[user.email].push(selectedCourse);
 }
 save();

 $("appContent").innerHTML=`
 <div class="panel" style="max-width:600px;margin:40px auto;text-align:center;padding:35px">
  <div style="font-size:55px">${score>=3?"🏆":"📚"}</div>
  <h1>${score>=3?"Excellent work!":"Keep practising!"}</h1>
  <h2>${score}/${questions.length} correct answers</h2>
  <p style="color:var(--muted);font-size:13px">${score>=3?"You passed the assessment. Your course is marked complete.":"You need at least 3 correct answers to pass."}</p>
  <button class="btn-primary" onclick="renderDetails()">Back to course</button>
  <button class="btn-light" onclick="nav('dashboard')">Dashboard</button>
 </div>`;
}

function renderCertificates(){
 const list=allCourses().filter(c=>completed().includes(c.id));
 $("appContent").innerHTML=`
 <div class="welcome"><div><span class="eyebrow">YOUR ACHIEVEMENTS</span>
 <h1>My Certificates 🏅</h1><p>Celebrate the skills you have mastered.</p></div></div>
 ${list.length?list.map(c=>`
 <div class="certificate">
  <div style="font-size:40px">🏅</div>
  <span class="eyebrow">SKILLBRIDGE CERTIFICATE</span>
  <h2>${c.title}</h2>
  <p>Presented to ${user.name}</p>
  <p>Successfully completed this course.</p>
  <button class="btn-primary" onclick="downloadCertificate(${c.id})">Download Certificate</button>
 </div>`).join(""):`<div class="empty"><div style="font-size:40px">🏅</div><h3>No certificates yet</h3><p>Complete a course quiz to earn your certificate.</p><button class="btn-primary" onclick="nav('marketplace')">Explore courses</button></div>`}`;
}

function downloadCertificate(id){
 const c=courseById(id);
 const html=`<html><head><title>Certificate</title><style>
 body{font-family:Georgia;text-align:center;padding:65px;background:#f7faf7}
 .cert{border:10px double #367d61;padding:65px;background:white}
 h1{font-size:42px;color:#367d61}
 h2{font-size:30px}
 </style></head><body><div class="cert">
 <h2>SKILLBRIDGE</h2><p>CERTIFICATE OF COMPLETION</p>
 <h1>Certificate</h1><p>This certificate is proudly presented to</p>
 <h2>${user.name}</h2><p>for successfully completing</p>
 <h2>${c.title}</h2><p>Issued on ${new Date().toLocaleDateString()}</p>
 </div><script>window.print()<\/script></body></html>`;
 const w=window.open("","_blank");
 if(!w){toast("Allow pop-ups to print your certificate.");return;}
 w.document.write(html);
 w.document.close();
}

function renderInstructor(){
 const list=storage.created.filter(c=>c.owner===user.email);
 $("appContent").innerHTML=`
 <div class="welcome"><div><span class="eyebrow">INSTRUCTOR STUDIO</span>
 <h1>Welcome, ${user.name.split(" ")[0]} 👋</h1><p>Manage your courses and learning content.</p></div>
 <button class="btn-primary" onclick="createCourseForm()">+ Create Course</button></div>
 <div class="stats">
 ${stat("My courses",list.length,"📚","Created courses")}
 ${stat("Student enrollments",list.reduce((a,c)=>a+enrolledCount(c.id),0),"👥","Demo enrollment data")}
 ${stat("Course modules",list.reduce((a,c)=>a+c.modules.length,0),"📖","Learning content")}
 ${stat("Certificates",completed().length,"🏅","Demo achievements")}
 </div>
 <div class="section-head"><h3>Manage your courses</h3></div>
 <div class="panel">
 ${list.length?list.map(c=>`
 <div class="course-row">
 <div class="course-art ${c.art}">${c.icon}</div>
 <div class="course-info"><h4>${c.title}</h4><small>${c.category} · ${c.modules.length} modules</small></div>
 <span class="eyebrow">DRAFT</span>
 <button class="secondary" onclick="deleteCourse(${c.id})">Delete</button>
 </div>`).join(""):`<div class="empty"><div style="font-size:40px">🧑‍🏫</div><h3>No courses created yet</h3><p>Create your first course to begin teaching.</p><button class="btn-primary" onclick="createCourseForm()">Create Course</button></div>`}
 </div>
 <div class="section-head"><h3>Instructor tools</h3></div>
 <div class="instructor-card"><h3>📝 Assignment management</h3><p style="font-size:12px;color:var(--muted)">Create course assignments and review learner submissions. Assignment management is available as a demo interface.</p><button class="secondary" onclick="toast('Assignment workspace demo')">Open assignments</button></div>`;
}

function enrolledCount(id){
 return Object.values(storage.enrollments).filter(a=>a.includes(id)).length;
}

function createCourseForm(){
 $("appContent").innerHTML=`
 <div class="welcome"><div><span class="eyebrow">INSTRUCTOR STUDIO</span>
 <h1>Create a new course</h1><p>Share your knowledge with learners.</p></div></div>
 <form class="panel" id="courseForm" style="max-width:750px">
 <div class="form-grid">
  <div class="field"><label>Course title</label><input name="title" required minlength="4" placeholder="Enter course title"></div>
  <div class="field"><label>Category</label><select name="category"><option>Data</option><option>Design</option><option>Development</option><option>Business</option></select></div>
  <div class="field"><label>Difficulty</label><select name="level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
  <div class="field"><label>Duration</label><input name="duration" required placeholder="e.g. 5 hours"></div>
 </div>
 <div class="field"><label>Course description</label><textarea name="description" required minlength="10" placeholder="Describe your course..." style="width:100%;min-height:90px;padding:12px;border:1px solid var(--line);border-radius:10px"></textarea></div>
 <div class="field"><label>Course modules (one per line)</label><textarea name="modules" required placeholder="Introduction&#10;Core concepts&#10;Practical examples" style="width:100%;min-height:100px;padding:12px;border:1px solid var(--line);border-radius:10px"></textarea></div>
 <button class="btn-primary">Save Course Draft →</button>
 <button type="button" class="btn-light" onclick="nav('instructor')">Cancel</button>
 </form>`;

 $("courseForm").onsubmit=e=>{
  e.preventDefault();
  const f=new FormData(e.target);
  const title=f.get("title").trim();
  const modules=f.get("modules").split("\n").map(x=>x.trim()).filter(Boolean);
  if(modules.length<2){toast("Add at least two course modules.");return;}
  const c={
   id:Date.now(),title,category:f.get("category"),level:f.get("level"),
   duration:f.get("duration"),description:f.get("description"),
   modules,lessons:modules.length,instructor:user.name,
   icon:"📘",art:"blue",owner:user.email
  };
  storage.created.push(c);
  save();
  toast("Course draft created!");
  renderInstructor();
 };
}

function deleteCourse(id){
 if(!confirm("Delete this course draft?"))return;
 storage.created=storage.created.filter(c=>c.id!==id);
 save();
 renderInstructor();
 toast("Course deleted.");
}

// INITIAL PUBLIC PAGE
renderPublicCourses();
showHome();
