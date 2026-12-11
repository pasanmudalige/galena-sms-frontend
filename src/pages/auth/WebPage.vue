<template>
  <q-page class="chemistry-page">
    <header>
      <nav>
        <a class="brand" href="#home" @click.prevent="jumpTo('home')">CHEM<b>ISTRY.</b></a>
        <div class="links" id="chemistry-nav" :class="{ open: menuOpen }">
          <a href="#home" @click.prevent="jumpTo('home')">Home</a
          ><a href="#classes" @click.prevent="jumpTo('classes')">Classes</a
          ><a href="#about" @click.prevent="jumpTo('about')">About</a
          ><a href="#achievement" @click.prevent="jumpTo('achievement')" v-if="showAchievement"
            >Results</a
          ><a href="#gallery" @click.prevent="jumpTo('gallery')">Gallery</a
          ><a href="#portal" @click.prevent="jumpTo('portal')">Student portal</a>
        </div>
        <router-link class="btn" :to="{ name: 'student-register' }">Register now ↗</router-link
        ><button
          class="menu"
          aria-label="Toggle menu"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="chemistry-nav"
          @click="menuOpen = !menuOpen"
        >
          ☰
        </button>
      </nav>
    </header>
    <main id="home">
      <section class="hero">
        <div class="hero-inner">
          <div>
            <span class="pill">● &nbsp; 2029 A/L · Registrations open</span>
            <h1>Your future.<br /><span>Your chemistry.</span></h1>
            <div class="teacher-name" lang="si">
              <span>කාශ්මිරා</span><strong>කරුණානායක</strong
              ><small lang="en">B.Sc · UNIVERSITY OF KELANIYA</small>
            </div>
            <p>
              Advanced Level Chemistry with clear concepts, focused practice and a structured
              approach to your A/L journey.
            </p>
            <div class="actions">
              <a class="btn" href="#classes" @click.prevent="jumpTo('classes')">Explore classes ↓</a
              ><router-link class="btn outline" :to="{ name: 'student-register' }"
                >Register online ↗</router-link
              >
            </div>
            <p class="hero-location">Galle · Hirimbura – Karapitiya</p>
          </div>
          <div class="photo">
            <img alt="Kashmira Karunanayake" src="~assets/chemistry-portrait.webp" />
            <div class="portrait-caption">CHEMISTRY <span> / </span> ADVANCED LEVEL</div>
          </div>
        </div>
      </section>
      <div class="stats">
        <div>
          <div><strong>2029 A/L</strong><span>New intake</span></div>
          <div><strong>2 locations</strong><span>Choose your class</span></div>
          <div><strong>Galena.lk</strong><span>Digital student portal</span></div>
        </div>
      </div>
      <section class="section" id="classes">
        <div class="eyebrow">Find your class</div>
        <h2>Start your journey here.</h2>
        <p class="muted">Choose your batch and the class that suits your schedule.</p>
        <div class="tabs" role="group" aria-label="Select A/L year">
          <button
            v-for="year in years"
            :key="year"
            type="button"
            :class="{ active: activeYear === year }"
            :aria-pressed="activeYear === year"
            @click="activeYear = year"
          >
            {{ year }} A/L
          </button>
        </div>
        <div class="cards">
          <article v-for="group in batches[activeYear]" :key="group.name" class="card">
            <span class="label"
              >{{ group.name }} · {{ activeYear === '2029' ? 'NEW INTAKE' : 'WEEKLY CLASS' }}</span
            >
            <div class="date">
              <div class="datebox" :class="{ weekly: activeYear !== '2029' }">
                <small>{{ group.month }}</small
                ><strong>{{ group.day }}</strong>
              </div>
              <div>
                <h3>{{ group.place }}</h3>
                <div class="muted">{{ group.location }}</div>
              </div>
            </div>
            <p lang="si">
              {{ group.venueSinhala }}<span v-if="group.night" lang="en"> · Night class</span>
            </p>
            <p>
              <strong>{{ group.time }}</strong>
            </p>
            <button type="button" class="btn" @click="joinClass(group)">Join this class ↗</button>
          </article>
        </div>
      </section>
      <section class="band" id="about">
        <div class="section">
          <div class="eyebrow">අපි ගැන · About us</div>
          <h2>Learn chemistry with confidence.</h2>
          <p class="muted">Chemistry by Kashmira Karunanayake · B.Sc (University of Kelaniya)</p>
          <div class="features">
            <article class="card">
              <div class="symbol">◎</div>
              <h3>Concept-focused learning</h3>
              <p class="muted">Build a strong understanding of chemistry fundamentals.</p>
            </article>
            <article class="card">
              <div class="symbol">▤</div>
              <h3>Exam preparation</h3>
              <p class="muted">Practice past papers and model questions with guidance.</p>
            </article>
            <article class="card">
              <div class="symbol">◇</div>
              <h3>Practical understanding</h3>
              <p class="muted">Connect classroom theory with practical chemistry.</p>
            </article>
          </div>
        </div>
      </section>
      <section class="section" v-if="showAchievement" id="achievement">
        <div class="award">
          <div>
            <div class="eyebrow">A moment of pride · 2024 A/L</div>
            <h2>Excellence worth celebrating.</h2>
            <div class="award-rank">01<span>ST</span></div>
            <h3>Galle District · Physical Science stream</h3>
            <p><strong>Limath Lothila</strong><br />St. Aloysius' College, Galle</p>
          </div>
          <div class="award-photo">
            <img
              alt="Limath Lothila, 2024 Galle District first in the Physical Science stream"
              src="~assets/chemistry-district-first.webp"
            />
          </div>
        </div>
      </section>
      <section class="section" id="gallery">
        <div class="eyebrow">Life at our chemistry class</div>
        <h2>Beyond the classroom.</h2>
        <p class="muted">Explore our class announcements and highlights.</p>
        <div class="gallery-grid">
          <button
            v-for="(photo, index) in gallery"
            :key="photo.src"
            type="button"
            class="gallery-item"
            @click="openPhoto(index)"
          >
            <img :src="photo.src" alt="" loading="lazy" />
            <span>{{ photo.title }} <b aria-hidden="true">↗</b></span>
          </button>
        </div>
      </section>
      <dialog
        ref="lightbox"
        class="lightbox"
        aria-label="Gallery photo"
        @click.self="lightbox.close()"
        @keydown.left.prevent="movePhoto(-1)"
        @keydown.right.prevent="movePhoto(1)"
      >
        <button type="button" class="close" aria-label="Close gallery" @click="lightbox.close()">
          ×
        </button>
        <img v-if="activePhoto" :src="activePhoto.src" :alt="activePhoto.title" />
        <div class="light-controls">
          <button type="button" aria-label="Previous photo" @click="movePhoto(-1)">←</button>
          <span aria-live="polite"
            >{{ activePhoto?.title }} · {{ photoIndex + 1 }} / {{ gallery.length }}</span
          >
          <button type="button" aria-label="Next photo" @click="movePhoto(1)">→</button>
        </div>
      </dialog>
      <section class="section about" id="portal">
        <div>
          <div class="eyebrow">Your digital classroom</div>
          <h2>Everything starts at Galena.lk.</h2>
          <p class="muted">
            New students can register through our student portal. Existing students can log in to
            the Galena.lk student portal.
          </p>
        </div>
        <div class="portal">
          <div class="eyebrow" style="color: #d9a9fb">STUDENT PORTAL</div>
          <h2>Galena.lk ↗</h2>
          <p>Connect with your chemistry class.</p>
          <div class="actions">
            <router-link class="btn" :to="{ name: 'student-register' }">Create account</router-link
            ><router-link class="btn outline" :to="{ name: 'login' }">Log in</router-link>
          </div>
        </div>
      </section>
      <section class="section faq">
        <div class="eyebrow">Questions?</div>
        <h2>Frequently asked questions</h2>
        <details>
          <summary>How do I register?</summary>
          <p>Register through Galena.lk or send a WhatsApp message to 071 53 685 53.</p>
        </details>
        <details>
          <summary>Where are the 2029 A/L classes held?</summary>
          <p>Science Center, Galle and Princeton, Hirimbura – Karapitiya.</p>
        </details>
        <details>
          <summary>How can I get details about other batches?</summary>
          <p>
            Select your A/L year in the Classes section to view both weekly groups. Both 2027 and
            2028 A/L groups are held at Princeton, Hirimbura – Karapitiya.
          </p>
        </details>
      </section>
    </main>
    <footer class="footer">
      <div>
        <div>
          <strong>CHEMISTRY.</strong>
          <p>Kashmira Karunanayake<br />Galle, Sri Lanka</p>
        </div>
        <div>
          <strong>Contact</strong>
          <p>
            <a href="tel:+94715368553">071 53 685 53</a><br /><router-link :to="{ name: 'login' }"
              >Galena.lk</router-link
            >
          </p>
        </div>
        <div>© Chemistry by Kashmira Karunanayake</div>
      </div>
    </footer>
    <a class="floating" href="https://wa.me/94715368553" target="_blank" rel="noopener noreferrer"
      >◉ WhatsApp us</a
    >
    <dialog ref="registerDialog" aria-labelledby="join-class-heading">
      <button class="close" type="button" @click="registerDialog.close()" aria-label="Close">
        ×
      </button>
      <h2 id="join-class-heading" style="font-size: 28px">Join the class</h2>
      <p class="muted">{{ selectedClass }}</p>
      <form @submit.prevent="continueOnWhatsApp">
        <label for="name">Student name</label
        ><input
          id="name"
          v-model.trim="studentName"
          autocomplete="name"
          required
          placeholder="Full name"
        /><label for="school">School (optional)</label
        ><input id="school" v-model.trim="school" placeholder="School name" /><button
          class="btn"
          style="width: 100%"
        >
          Continue on WhatsApp ↗
        </button>
      </form>
      <p>
        <router-link :to="{ name: 'student-register' }" style="color: #7928a8"
          >Or register directly on Galena.lk ↗</router-link
        >
      </p>
    </dialog>
  </q-page>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;600;800;900&display=swap');
.chemistry-page {
  background: #f9f7fc;
  color: #20172b;
  font-family: Arial, sans-serif;
  font-size: 16px;
}
a {
  color: inherit;
  text-decoration: none;
}
button,
.btn {
  cursor: pointer;
}
button {
  font: inherit;
}
header {
  background: white;
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid #eee;
}
nav {
  max-width: 1200px;
  margin: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 25px;
  gap: 20px;
}
.brand {
  font-weight: 900;
  letter-spacing: -1px;
  font-size: 23px;
}
.brand b {
  color: #8c36ba;
}
nav .links {
  display: flex;
  gap: 25px;
  font-size: 14px;
  font-weight: 600;
}
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 10px;
  padding: 15px 22px;
  font-weight: 700;
  background: #7928a8;
  color: white;
  gap: 8px;
}
.btn:hover {
  filter: brightness(1.12);
}
.outline {
  background: transparent;
  border: 1px solid #ac8ac3;
  color: inherit;
}
.hero {
  background: radial-gradient(ellipse at 78% 40%, #66328a 0, transparent 46%), #1b1028;
  color: white;
  overflow: hidden;
}
.hero-inner {
  max-width: 1200px;
  margin: auto;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  min-height: 540px;
  align-items: center;
  padding: 60px 25px 0;
  gap: 25px;
}
.eyebrow {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #a55ad3;
}
.hero .eyebrow {
  color: #e1b5ff;
}
.pill {
  display: inline-block;
  border: 1px solid #8758a6;
  border-radius: 40px;
  padding: 8px 14px;
  background: #ffffff0d;
  font-size: 13px;
}
.hero h1 {
  font-size: clamp(45px, 6vw, 83px);
  line-height: 0.98;
  letter-spacing: -4px;
  margin: 22px 0;
}
.hero h1 span {
  color: #d29bf5;
}
.hero p {
  color: #ded3e7;
  line-height: 1.7;
  max-width: 510px;
  font-size: 17px;
}
.actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin: 28px 0;
}
.photo {
  position: relative;
  align-self: end;
  display: flex;
  justify-content: center;
  height: 490px;
}
.photo:before {
  content: '';
  position: absolute;
  width: 390px;
  height: 390px;
  border: 1px solid #a67bc7;
  border-radius: 50%;
  top: 30px;
  opacity: 0.5;
  box-shadow:
    0 0 0 25px #ffffff08,
    0 0 0 55px #ffffff05;
}
.photo img {
  position: relative;
  max-width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom;
}
.photo .tag {
  position: absolute;
  bottom: 25px;
  left: 0;
  background: #fff;
  color: #251535;
  padding: 15px 20px;
  border-radius: 12px;
  box-shadow: 0 8px 30px #0003;
  font-size: 14px;
}
.tag strong {
  display: block;
  margin-bottom: 5px;
}
.stats {
  background: white;
  border-bottom: 1px solid #ece5f0;
}
.stats > div {
  max-width: 1150px;
  margin: auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 22px;
  gap: 15px;
}
.stats strong {
  display: block;
  font-size: 20px;
  color: #7928a8;
  margin-bottom: 5px;
}
.stats span {
  font-size: 13px;
  color: #675e70;
}
.section {
  max-width: 1150px;
  margin: auto;
  padding: 70px 25px;
  scroll-margin-top: 75px;
}
h2 {
  font-size: clamp(28px, 4vw, 43px);
  letter-spacing: -1.5px;
  margin: 10px 0;
}
p {
  line-height: 1.6;
}
.muted {
  color: #70667a;
}
.tabs {
  display: flex;
  gap: 8px;
  margin: 24px 0;
  flex-wrap: wrap;
}
.tabs button {
  border: 1px solid #e5dbea;
  background: white;
  padding: 11px 20px;
  border-radius: 30px;
  color: #51415d;
}
.tabs .active {
  background: #271536;
  color: white;
  border-color: #271536;
}
.cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}
.card {
  background: white;
  border: 1px solid #e9e0ef;
  border-radius: 19px;
  padding: 25px;
  box-shadow: 0 6px 25px #33114b08;
}
.date {
  display: flex;
  gap: 18px;
  align-items: center;
  margin: 18px 0;
}
.datebox {
  min-width: 95px;
  text-align: center;
  background: #f1e5fa;
  color: #7425a2;
  border-radius: 13px;
  padding: 12px;
}
.datebox strong {
  display: block;
  font-size: 43px;
  line-height: 1;
}
.datebox small {
  font-weight: 700;
}
.card h3 {
  font-size: 24px;
  margin: 5px 0;
}
.card .btn {
  width: 100%;
  margin-top: 15px;
}
.label {
  font-size: 12px;
  color: #7729a8;
  font-weight: 700;
}
.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-top: 25px;
}
.features h3 {
  margin: 12px 0 8px;
}
.symbol {
  font-size: 26px;
  color: #8a3cb9;
}
.band {
  background: #eee4f7;
}
.about {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 50px;
  align-items: center;
}
.portal {
  background: #251435;
  color: white;
  border-radius: 22px;
  padding: 35px;
}
.portal p {
  color: #ded0e9;
}
.faq details {
  background: white;
  border: 1px solid #e9e0ef;
  border-radius: 12px;
  margin: 10px 0;
  padding: 18px;
}
.faq summary {
  cursor: pointer;
  font-weight: 700;
}
.footer {
  background: #1b1028;
  color: #ddd0e8;
  padding: 35px 25px;
}
.footer > div {
  max-width: 1100px;
  margin: auto;
  display: flex;
  justify-content: space-between;
  gap: 25px;
  flex-wrap: wrap;
}
.floating {
  position: fixed;
  bottom: 22px;
  right: 22px;
  background: #7928a8;
  color: white;
  padding: 14px 20px;
  border-radius: 40px;
  box-shadow: 0 8px 25px #0003;
  z-index: 9;
  font-weight: 700;
}
dialog {
  border: 0;
  border-radius: 20px;
  width: min(460px, 94vw);
  padding: 28px;
  box-shadow: 0 20px 100px #0005;
}
dialog::backdrop {
  background: #170c24aa;
}
dialog input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 8px 0 16px;
}
dialog label {
  font-size: 14px;
  font-weight: bold;
}
.close {
  float: right;
  border: 0;
  background: #eee;
  border-radius: 50%;
  width: 32px;
  height: 32px;
}
.menu {
  display: none;
}
@media (max-width: 760px) {
  nav .links {
    display: none;
  }
  .menu {
    display: block;
    border: 0;
    background: transparent;
    font-size: 24px;
  }
  nav .links.open {
    display: flex;
    position: absolute;
    top: 70px;
    left: 0;
    right: 0;
    background: white;
    padding: 20px;
    flex-direction: column;
  }
  .hero-inner {
    grid-template-columns: 1fr;
    padding-top: 35px;
  }
  .hero h1 {
    letter-spacing: -2px;
  }
  .photo {
    height: 350px;
  }
  .photo:before {
    width: 260px;
    height: 260px;
  }
  .cards,
  .features,
  .about {
    grid-template-columns: 1fr;
  }
  .section {
    padding: 45px 20px;
  }
  .stats > div {
    padding: 18px 14px;
  }
  .stats strong {
    font-size: 16px;
  }
  nav > .btn {
    display: none;
  }
  .floating {
    font-size: 13px;
  }
  .photo .tag {
    bottom: 12px;
  }
}

.hero-inner {
  min-height: 640px;
  padding-top: 45px;
  grid-template-columns: 1.1fr 0.9fr;
}
.hero h1 {
  font-size: clamp(42px, 5vw, 69px);
  margin: 20px 0;
}
.teacher-name {
  font-family: 'Noto Sans Sinhala', sans-serif;
  line-height: 1.25;
  margin: 24px 0 18px;
  border-left: 4px solid #ce91fb;
  padding-left: 18px;
}
.teacher-name span,
.teacher-name strong {
  display: block;
  font-size: clamp(29px, 3.6vw, 50px);
  font-weight: 900;
  letter-spacing: -1px;
}
.teacher-name strong {
  color: #e5b8ff;
}
.teacher-name small {
  display: block;
  font: 700 10px Arial;
  letter-spacing: 2px;
  color: #c9b4da;
  margin-top: 15px;
}
.photo {
  height: 550px;
  align-self: end;
  isolation: isolate;
}
.photo img {
  width: 100%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 12px 28px #140b2870);
}
.photo:before {
  top: 35px;
  width: min(95%, 440px);
  height: auto;
  aspect-ratio: 1;
}
.portrait-caption {
  position: absolute;
  bottom: 20px;
  right: 0;
  background: #211333d9;
  border: 1px solid #ffffff35;
  border-radius: 8px;
  padding: 12px 17px;
  font-size: 11px;
  letter-spacing: 2px;
  font-weight: bold;
}
.portrait-caption span {
  color: #d29bf5;
}
.award {
  display: grid;
  grid-template-columns: 1.4fr 0.6fr;
  gap: 30px;
  align-items: center;
  background: #241333;
  color: white;
  padding: 44px;
  border-radius: 26px;
  overflow: hidden;
  position: relative;
}
.award .eyebrow {
  color: #d29bf5;
}
.award-rank {
  font-size: 100px;
  font-weight: 900;
  line-height: 1;
  color: #dcb0fa;
  letter-spacing: -7px;
}
.award-rank span {
  font-size: 30px;
  letter-spacing: 0;
  vertical-align: top;
}
.award-photo img {
  width: 100%;
  max-width: 250px;
  aspect-ratio: 1;
  object-fit: cover;
  border: 5px solid #cda5ef;
  border-radius: 50%;
}
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-top: 25px;
}
.gallery-item {
  background: white;
  border: 1px solid #e9e0ef;
  border-radius: 18px;
  overflow: hidden;
  padding: 0;
  text-align: left;
  color: inherit;
  transition: transform 0.2s;
}
.gallery-item:hover {
  transform: translateY(-5px);
}
.gallery-item img {
  width: 100%;
  height: 300px;
  object-fit: contain;
  background: #eee5f5;
  display: block;
}
.gallery-item span {
  display: flex;
  justify-content: space-between;
  padding: 16px;
  font-weight: 700;
  font-size: 14px;
}
.lightbox {
  width: min(760px, 94vw);
  background: #211333;
  color: white;
  padding: 18px;
}
.lightbox > img {
  display: block;
  max-height: 75vh;
  max-width: 100%;
  margin: 12px auto;
  object-fit: contain;
}
.light-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.light-controls button {
  background: #75419a;
  color: white;
  border: 0;
  border-radius: 8px;
  padding: 10px 18px;
}
.lightbox .close {
  position: absolute;
  right: 12px;
  top: 12px;
}
@media (max-width: 760px) {
  .hero-inner {
    grid-template-columns: 1fr;
    min-height: 0;
  }
  .photo {
    height: 390px;
  }
  .award {
    grid-template-columns: 1fr;
    padding: 25px;
  }
  .award-photo img {
    max-width: 180px;
  }
  .gallery-grid {
    grid-template-columns: 1fr 1fr;
  }
  .gallery-item img {
    height: 210px;
  }
  .gallery-item span {
    font-size: 12px;
    padding: 10px;
  }
}
@media (max-width: 420px) {
  .gallery-grid {
    grid-template-columns: 1fr;
  }
  .photo {
    height: 350px;
  }
}
.datebox.weekly strong {
  font-size: 31px;
  line-height: 1.38;
}
.chemistry-page {
  line-height: normal;
}
.hero-location {
  font-size: 13px !important;
}
.band,
#home {
  scroll-margin-top: 75px;
}
[lang='si'] {
  font-family: 'Noto Sans Sinhala', sans-serif;
}
.teacher-name small {
  line-height: 1.4;
}
.stats span {
  display: inline-block;
}
dialog {
  margin: auto;
}
.lightbox > img {
  min-height: 80px;
}
@media (max-width: 420px) {
  .footer {
    padding-bottom: 85px;
  }
}
</style>
<script setup>
import { computed, nextTick, ref } from 'vue'
import { useMeta } from 'quasar'

defineOptions({ name: 'WebPage' })
useMeta({ title: 'Chemistry | Kashmira Karunanayake' })

const showAchievement = true
const menuOpen = ref(false)
const years = ['2029', '2028', '2027']
const activeYear = ref(years[0])
const princeton = {
  place: 'Princeton',
  location: 'Hirimbura – Karapitiya',
  venueSinhala: 'හිරිඹුර - කරාපිටිය',
}

function weeklyGroup(name, day, time, night = false) {
  return { ...princeton, name, month: 'EVERY', day, time, night }
}

const batches = {
  2029: [
    {
      name: 'Group 01',
      month: 'DEC 2026',
      day: '27',
      place: 'Science Center',
      location: 'Galle',
      venueSinhala: 'සයන්ස් සෙන්ටර් · ගාල්ල',
      time: 'Sunday · 8:30 AM – 11:30 AM',
    },
    {
      ...princeton,
      name: 'Group 02',
      month: 'JAN 2027',
      day: '04',
      time: 'Monday · 6:00 PM – 9:00 PM',
      night: true,
    },
  ],
  2028: [
    weeklyGroup('Group 01', 'TUE', 'Tuesday · 3:00 PM – 6:00 PM'),
    weeklyGroup('Group 02', 'SUN', 'Sunday · 6:00 PM – 9:00 PM', true),
  ],
  2027: [
    weeklyGroup('Group 01', 'WED', 'Wednesday · 3:00 PM – 6:00 PM'),
    weeklyGroup('Group 02', 'SAT', 'Saturday · 6:00 PM – 9:00 PM', true),
  ],
}

const registerDialog = ref(null)
const selectedClass = ref('')
const studentName = ref('')
const school = ref('')
const whatsapp = 'https://wa.me/94715368553'

function joinClass(group) {
  selectedClass.value = [activeYear.value + ' A/L', group.name, group.place, group.time].join(' – ')
  registerDialog.value.showModal()
}

function continueOnWhatsApp() {
  const message = [
    'Hello, I would like to register for ' + selectedClass.value,
    'Student: ' + studentName.value,
    school.value && 'School: ' + school.value,
  ]
    .filter(Boolean)
    .join('\n')
  window.open(whatsapp + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer')
}

async function jumpTo(id) {
  menuOpen.value = false
  await nextTick()

  const section = document.getElementById(id)
  section?.setAttribute('tabindex', '-1')
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

const galleryImages = import.meta.glob(
  '/src/assets/chemistry-gallery/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}',
  { eager: true, query: '?url', import: 'default' },
)
const gallery = Object.entries(galleryImages)
  .sort(([first], [second]) => first.localeCompare(second, undefined, { numeric: true }))
  .map(([path, src]) => {
    const filename = path.split('/').at(-1)
    const title = filename
      .replace(/\.[^.]+$/, '')
      .replace(/^\d+[-_ ]+/, '')
      .replace(/A-L/g, 'A/L')
      .replace(/[_-]+/g, ' ')
    return { src, title }
  })

const lightbox = ref(null)
const photoIndex = ref(0)
const activePhoto = computed(() => gallery[photoIndex.value])

function openPhoto(index) {
  photoIndex.value = index
  lightbox.value.showModal()
}

function movePhoto(offset) {
  photoIndex.value = (photoIndex.value + offset + gallery.length) % gallery.length
}
</script>
