/* =====================================================================
 * ตั้งค่าระบบ
 * API_URL : วาง URL ของ Google Apps Script Web App (ลงท้ายด้วย /exec)
 *           ถ้าเว้นว่าง ระบบจะทำงานใน "โหมดสาธิต" (เก็บข้อมูลในเครื่องผู้ใช้)
 * ===================================================================== */
window.CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbwlZQT6keBpy4W81tMNKm8vTV8ljKiO6bFw4E8ufqVxbcRsx4rCEEbIwJaOOe-lP4sD/exec',
  REFRESH_SECONDS: 10,         // ความถี่ตรวจสอบข้อมูลใหม่แบบเรียลไทม์ (วินาที)
  DIRECTOR_NAME: '',           // ชื่อผู้อำนวยการ (แสดงบนเกียรติบัตร) เว้นว่างได้
  DIRECTOR_TITLE: 'ผู้อำนวยการวิทยาลัยเทคนิคท่าหลวงซิเมนต์ไทยอนุสรณ์',
  // เครื่องพิมพ์สำหรับสั่งพิมพ์ผ่านมือถือ (แสดงก่อนพิมพ์เกียรติบัตร / Portfolio / บัตร)
  PRINTER: {
    MODEL: 'Canon PIXMA TS307',
    LOCATION: 'ห้องงานทะเบียน',
    APP: 'Canon PRINT',
    SERIAL: 'KSFV22232',
    PLAY_URL: 'https://play.google.com/store/apps/details?id=jp.co.canon.bsd.ad.pixmaprint'
  }
};
