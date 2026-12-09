/* ไฟล์นี้สร้างอัตโนมัติจาก js/core.js + apps-script/adapter.gs.js — อย่าแก้ไขโดยตรง */

/* =====================================================================
 * core.js — ตรรกะหลักของระบบ "คนดีศรีท่าหลวง (ทำดีมีเกียรติ)"
 * ไฟล์นี้ใช้ร่วมกันทั้งฝั่งเว็บ (โหมดสาธิต) และ Google Apps Script (Code.gs)
 * ถ้าแก้ไขไฟล์นี้ ให้รัน  node tools/build-gs.mjs  เพื่อสร้าง Code.gs ใหม่
 * ===================================================================== */
var TLD = (function () {
  'use strict';

  // ชื่อสถานศึกษา / ชื่อแอป (ผู้ดูแลระบบเปลี่ยนได้ในเมนู ตั้งค่าระบบ)
  var DEFAULT_BRAND = { college: 'วิทยาลัยเทคนิคท่าหลวงซิเมนต์ไทยอนุสรณ์', appName: 'คนดีศรีท่าหลวง', slogan: 'ทำดีมีเกียรติ', logo: '' };
  var BRAND = JSON.parse(JSON.stringify(DEFAULT_BRAND));
  // ธีมสีของระบบ
  var DEFAULT_THEME = { primary: '#8B1E24', secondary: '#14244B', accent: '#D99B26' };
  var THEME = JSON.parse(JSON.stringify(DEFAULT_THEME));

  // หมวดหมู่ความดีและค่าคะแนน — ผู้ดูแลระบบปรับแต้ม/เพิ่มหมวด/ปิดใช้งานได้ (icon = ชื่อไอคอนภาพใน art.js)
  var DEFAULT_CATS = [
    { id: 'fame',       name: 'สร้างชื่อเสียงและคุณประโยชน์แก่สถาบัน', short: 'สร้างชื่อเสียง',     points: 3, icon: 'trophy', color: '#C28411', active: true },
    { id: 'honest',     name: 'ความซื่อสัตย์สุจริต (เก็บของได้ส่งคืน)', short: 'ซื่อสัตย์สุจริต',    points: 2, icon: 'gem',    color: '#22396F', active: true },
    { id: 'volunteer',  name: 'จิตอาสาพัฒนาวิทยาลัยและชุมชน',        short: 'จิตอาสา',          points: 2, icon: 'sprout', color: '#1E7F48', active: true },
    { id: 'grateful',   name: 'ความกตัญญูและช่วยเหลือผู้อื่น',          short: 'กตัญญู/ช่วยเหลือ',   points: 1, icon: 'heart',  color: '#8B1E24', active: true },
    { id: 'discipline', name: 'รักษาระเบียบวินัยและสิ่งแวดล้อม',        short: 'วินัย/สิ่งแวดล้อม',  points: 1, icon: 'leaf',   color: '#2F7FA3', active: true }
  ];
  var CATEGORIES = JSON.parse(JSON.stringify(DEFAULT_CATS));
  var CAT_ICONS = ['trophy', 'gem', 'sprout', 'heart', 'leaf', 'star', 'award', 'book', 'users', 'shield', 'check', 'user'];
  function activeCats() { return CATEGORIES.filter(function (c) { return c.active !== false; }); }

  // ปีการศึกษา (พ.ศ.) — เริ่ม 16 พฤษภาคม
  function academicYear(dateStr) {
    var d = dateStr ? new Date(String(dateStr).slice(0, 10) + 'T00:00:00') : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var y = d.getFullYear() + 543, m = d.getMonth() + 1, day = d.getDate();
    return (m > 5 || (m === 5 && day >= 16)) ? y : y - 1;
  }
  var YEAR = { current: academicYear() };

  // แผนกวิชาเริ่มต้น (ผู้ดูแลระบบเพิ่ม/แก้ไขได้ในเมนู ตั้งค่าระบบ)
  var DEFAULT_DEPTS = [
    'ช่างยนต์', 'ช่างกลโรงงาน', 'ช่างเชื่อมโลหะ', 'ช่างไฟฟ้ากำลัง', 'ช่างอิเล็กทรอนิกส์',
    'ช่างก่อสร้าง', 'เมคคาทรอนิกส์และหุ่นยนต์', 'การบัญชี', 'เทคโนโลยีธุรกิจดิจิทัล'
  ];
  var DEPTS = DEFAULT_DEPTS.slice();

  var LEVELS = ['ปวช.1', 'ปวช.2', 'ปวช.3', 'ปวส.1', 'ปวส.2'];

  // กลุ่มเรียนและครูที่ปรึกษา (จากไฟล์ กลุ่มเรียนครูที่ปรึกษา.docx)
  // รูปแบบ: รหัสกลุ่มเรียน|ชื่อย่อกลุ่มเรียน|ระดับชั้น|สาขาวิชา|ครูที่ปรึกษา (หลายคนคั่นด้วย ;  คนแรก = ครูที่ปรึกษาหลัก)
  var GROUP_DATA = [
    '652010401|ชฟ.65.1|ปวช.3|ไฟฟ้ากำลัง|นายวัชระ ศิริวงษ์',
    '652010402|ชฟ.65.2|ปวช.3|ไฟฟ้ากำลัง|นายวัชระ ศิริวงษ์',
    '652010404|ชฟ.65.4|ปวช.3|ไฟฟ้ากำลัง|นายมงคล ผลพุด',
    '652020401|คธ.65.1|ปวช.3|คอมพิวเตอร์ธุรกิจ|นายสุรศักดิ์ มะหังสา',
    '662010101|ชย.66.1|ปวช.3|ยานยนต์|นายชิตมงคล พงษ์สิงห์',
    '662010102|ชย.66.2|ปวช.3|ยานยนต์|นายชิตมงคล พงษ์สิงห์',
    '662010201|ชก.66.1|ปวช.3|เครื่องมือกล|นายจิรศักดิ์ แขมโค้ง',
    '662010202|ชก.66.2|ปวช.3|เครื่องมือกล|นางสาวกมลเนตร ดวงคันที',
    '662010205|ชก.66.5(ทวิภาคี)|ปวช.3|เครื่องมือกล|นายณัฐวัฒน์ เพิ่มพูน',
    '662010301|ชช.66.1|ปวช.3|โครงสร้าง|ว่าที่ร้อยตรีรัตนวิทย์ ชัยเสนา',
    '662010402|ชฟ.66.2|ปวช.3|ไฟฟ้ากำลัง|นายศุภเลิศ ฉายา',
    '662011101|ชบ.66.1(ทวิภาคี)|ปวช.3|ซ่อมบำรุงอุตสาหกรรม|นางสาวธนัชพร วงษ์มหา',
    '662020402|คธ.66.2|ปวช.3|คอมพิวเตอร์ธุรกิจ|นางสาวธัณย์นิชา เชาว์เจริญวิเศษ;วิกรม จิตรัก',
    '672010101|ชย.67.1|ปวช.3|ช่างยนต์|นายยุทธพล โสวัตร์',
    '672010102|ชย.67.2|ปวช.3|ช่างยนต์|นายภาณุวัตร นิโรภาส',
    '672010103|ชย.67.3|ปวช.3|ช่างยนต์|นายยุทธพล โสวัตร์',
    '672010201|ชก.67.1|ปวช.3|ช่างกลโรงงาน|นายคมสัน ปิ่นมั่น',
    '672010202|ชก.67.2|ปวช.3|ช่างกลโรงงาน|นางปาริฉัตร เวทสรากุล',
    '672010205|ชก.67.4(ทวิภาคี)|ปวช.3|ช่างกลโรงงาน|นายณรงค์ องอาจ',
    '672010301|ชช.67.1|ปวช.3|ช่างเชื่อมโลหะ|นายชาติชาย หัวดอน',
    '672010401|ชฟ.67.1|ปวช.3|ช่างไฟฟ้า|นางสาวเจนจิฬา สว่างจิตร์',
    '672010402|ชฟ.67.2|ปวช.3|ช่างไฟฟ้า|นางสาวเจนจิฬา สว่างจิตร์',
    '672010403|ชฟ.67.3|ปวช.3|ช่างไฟฟ้า|นางภัทราภรณ์ แก้วเกษการณ์',
    '672010501|ชอ.67.1|ปวช.3|อิเล็กทรอนิกส์|นายตันติกร ยอดทอง',
    '672011101|ชบ.67.1(ทวิภาคี)|ปวช.3|ช่างซ่อมบำรุง|นายอนุชิต ทองสุข',
    '672012701|ชม.67.1(ทวิภาคี)|ปวช.3|เมคคาทรอนิกส์และหุ่นยนต์|นายเดชาธร พิมาทัย',
    '672014301|ยฟ.67.1(ยานยนต์ไฟฟ้าทวิภาคี)|ปวช.3|ยานยนต์ไฟฟ้า|นางสาวรัตน์ตะวัน วงศ์ณรัตน์',
    '672020101|บช.67.1|ปวช.3|การบัญชี|นางวทันยา พลายละหาร',
    '672020201|กต.67.1|ปวช.3|การตลาด|นางสาวศิรินทร์ภรณ์ คำหนัน',
    '672190101|ชท.67.1|ปวช.3|เทคโนโลยีสารสนเทศ|นางสาวอรอุมา ปลื้มจิตร์',
    '672190102|ชท.67.2(โอนย้าย)|ปวช.3|เทคโนโลยีสารสนเทศ|นางสาวอรอุมา ปลื้มจิตร์',
    '672190901|ชค.67.1|ปวช.3|ช่างเทคนิคคอมพิวเตอร์|นายคฤหบดี บุ้งทิม',
    '672191001|ทธ.67.1|ปวช.3|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร',
    '672191002|ทธ.67.2|ปวช.3|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร',
    '682010101|ชย.68.1|ปวช.2|ช่างยนต์|นายธันวา มีสกุล',
    '682010102|ชย.68.2|ปวช.2|ช่างยนต์|นางสาววริศรา ดีนาน',
    '682010103|ชย.68.3|ปวช.2|ช่างยนต์|นายภาณุวัตร นิโรภาส',
    '682010104|ชย.68.4(ผู้เข้าเรียน67)|ปวช.2|ช่างยนต์|นายยุทธพล โสวัตร์',
    '682010201|ชก.68.1|ปวช.2|ช่างกลโรงงาน|นางสาวเจนจิรา ผ่านสำแดง',
    '682010202|ชก.68.2|ปวช.2|ช่างกลโรงงาน|นางสาวกัญญาภัค ไชยเพชร',
    '682010203|ชก.68.3|ปวช.2|ช่างกลโรงงาน|นายณัฐวัฒน์ เพิ่มพูน',
    '682010301|ชช.68.1(ทวิ)|ปวช.2|ช่างเชื่อมโลหะ|นางสาวพรรณธร พลเคน',
    '682010401|ชฟ.68.1|ปวช.2|ช่างไฟฟ้า|นายเริงฤทธิ์ กิจไพบูลทวี',
    '682010402|ชฟ.68.2|ปวช.2|ช่างไฟฟ้า|นายอภิชาติ เกษม',
    '682010403|ชฟ.68.3|ปวช.2|ช่างไฟฟ้า|นายอภิชาติ เกษม',
    '682010404|ชฟ.68.4(ผู้เข้าเรียน67)|ปวช.2|ช่างไฟฟ้า|นางภัทราภรณ์ แก้วเกษการณ์',
    '682010501|ชอ.68.1|ปวช.2|อิเล็กทรอนิกส์|นายศิริพงศ์ ชาลีน้อย',
    '682011101|ชบ.68.1|ปวช.2|ช่างซ่อมบำรุง|นายภาณุพงศ์ พุแค',
    '682012701|ชม.68.1(ทวิ)|ปวช.2|เมคคาทรอนิกส์และหุ่นยนต์|นายณันฐกานต์ โมธินา',
    '682014301|ยฟ.68.1(ทวิ)|ปวช.2|ยานยนต์ไฟฟ้า|นางสาวรัตน์ตะวัน วงศ์ณรัตน์',
    '682020101|บช.68.1|ปวช.2|การบัญชี|นางสาวสุภาวดี ผดุงเวช',
    '682020102|บช.68.2(ผู้เข้าเรียน67)|ปวช.2|การบัญชี|นางวทันยา พลายละหาร',
    '682020201|กต.68.1|ปวช.2|การตลาด|นางสาวสุนิสา อ่อนสิงห์',
    '682190101|ชท.68.1|ปวช.2|เทคโนโลยีสารสนเทศ|นายวิศรุต ไวโสภา',
    '682190102|ชท.68.2(ผู้เข้าเรียน67)|ปวช.2|เทคโนโลยีสารสนเทศ|นางสาวอรอุมา ปลื้มจิตร์',
    '682190901|ชค.68.1|ปวช.2|ช่างเทคนิคคอมพิวเตอร์|นายวสุภัทร กุลเมือง',
    '682191001|ทธ.68.1|ปวช.2|เทคโนโลยีธุรกิจดิจิทัล|นางสาวเมธาวี สุมโนจิตราภรณ์',
    '682191002|ทธ.68.2|ปวช.2|เทคโนโลยีธุรกิจดิจิทัล|นางสาวเมธาวี สุมโนจิตราภรณ์',
    '692010101|ชย.69.1|ปวช.1|ช่างยนต์|นายวิษณุ ทองมา',
    '692010102|ชย.69.2|ปวช.1|ช่างยนต์|นายเชษฐา ส่งพุ่ม',
    '692010201|ชก.69.1|ปวช.1|ช่างกลโรงงาน|นางสาวกมลเนตร ดวงคันที',
    '692010202|ชก.69.2|ปวช.1|ช่างกลโรงงาน|นายจิรศักดิ์ แขมโค้ง',
    '692010203|ชก.69.3|ปวช.1|ช่างกลโรงงาน|นางกาญจนา มีสุวรรณ์',
    '692010204|ชก.69.4|ปวช.1|ช่างกลโรงงาน|นางกาญจนา มีสุวรรณ์',
    '692010205|ชก.69.5|ปวช.1|ช่างกลโรงงาน|นายสุรพัฒน์ คำจันทร์',
    '692010301|ชช.69.1(ทวิ)|ปวช.1|ช่างเชื่อมโลหะ|นายชาติชาย หัวดอน',
    '692010401|ชฟ.69.1|ปวช.1|ช่างไฟฟ้า|นายกฤษฎา โชติวงษ์',
    '692010402|ชฟ.69.2|ปวช.1|ช่างไฟฟ้า|นายกฤษฎา โชติวงษ์',
    '692010403|ชฟ.69.3|ปวช.1|ช่างไฟฟ้า|นายกฤษฎา โชติวงษ์',
    '692010404|ชฟ.69.4(ผู้เข้าเรียน68)|ปวช.1|ช่างไฟฟ้า|นายอภิชาติ เกษม',
    '692011101|ชบ.69.1|ปวช.1|ช่างซ่อมบำรุง|นายอนุชิต ทองสุข',
    '692012701|ชม.69.1(ทวิ)|ปวช.1|เมคคาทรอนิกส์และหุ่นยนต์|นายคมสันต์ ลออวิไล',
    '692014301|ยฟ.69.1(ทวิ)|ปวช.1|ยานยนต์ไฟฟ้า|นางสาวนิศาชล ฟักไข่',
    '692020101|บช.69.1|ปวช.1|การบัญชี|นางสาวปริสา เหลืองธรรมชาติ;ณัฐวดี สุมโนจิตราภรณ์',
    '692020201|กต.69.1|ปวช.1|การตลาด|นางสาวศิรินทร์ภรณ์ คำหนัน',
    '692190901|ชค.69.1|ปวช.1|ช่างเทคนิคคอมพิวเตอร์|นายคฤหบดี บุ้งทิม',
    '692191001|ทธ.69.1|ปวช.1|เทคโนโลยีธุรกิจดิจิทัล|นางสาวพรพิมล คงชูดี',
    '702010101|ชย.70.1|ปวช.1|ช่างยนต์|นายยุทธพล โสวัตร์',
    '702010102|ชย.70.2|ปวช.1|ช่างยนต์|นายยุทธพล โสวัตร์',
    '702010103|ชย.70.3|ปวช.1|ช่างยนต์|นายยุทธพล โสวัตร์',
    '702010201|ชก.70.1|ปวช.1|ช่างกลโรงงาน|นายประเสริฐ บรรจง',
    '702010202|ชก.70.2|ปวช.1|ช่างกลโรงงาน|นายประเสริฐ บรรจง',
    '702010203|ชก.70.3|ปวช.1|ช่างกลโรงงาน|นายประเสริฐ บรรจง',
    '702010204|ชก.70.4|ปวช.1|ช่างกลโรงงาน|นายประเสริฐ บรรจง',
    '702010205|ชก.70.5(ทวิภาคี)|ปวช.1|ช่างกลโรงงาน|นายประเสริฐ บรรจง',
    '702010301|ชช.70.1(ทวิภาคี)|ปวช.1|ช่างเชื่อมโลหะ|นายชาติชาย หัวดอน',
    '702010401|ชฟ.70.1|ปวช.1|ช่างไฟฟ้า|นายเริงฤทธิ์ กิจไพบูลทวี',
    '702010402|ชฟ.70.2|ปวช.1|ช่างไฟฟ้า|นายเริงฤทธิ์ กิจไพบูลทวี',
    '702010403|ชฟ.70.3|ปวช.1|ช่างไฟฟ้า|นายเริงฤทธิ์ กิจไพบูลทวี',
    '702010404|ชฟ.70.4|ปวช.1|ช่างไฟฟ้า|นายเริงฤทธิ์ กิจไพบูลทวี',
    '702010501|ชอ.70.1|ปวช.1|อิเล็กทรอนิกส์|นายศิริพงศ์ ชาลีน้อย',
    '702011101|ชบ.70.1|ปวช.1|ช่างซ่อมบำรุง|นายสันติ ปรางแก้ว',
    '702012701|ชม.70.1(ทวิภาคี)|ปวช.1|เมคคาทรอนิกส์และหุ่นยนต์|นายเดชาธร พิมาทัย',
    '702014301|ยฟ.70.1(ทวิภาคี)|ปวช.1|ยานยนต์ไฟฟ้า|นายภาคภูมิ ทับสีหา',
    '702020101|บช.70.1|ปวช.1|การบัญชี|นางสาวกชรัตน์ แหวนทับทิม',
    '702020201|กต.70.1|ปวช.1|การตลาด|นางสาวเบญจวรรณ ชูมงคล',
    '702190901|ชค.70.1|ปวช.1|ช่างเทคนิคคอมพิวเตอร์|นายกนก ทองเนื้อดี',
    '702191001|ทธ.70.1|ปวช.1|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร',
    '702191002|ทธ.70.2|ปวช.1|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร',
    '663010402|สฟค.66.2|ปวส.2|ไฟฟ้าการควบคุมทางอุตสาหกรรม|นายเริงฤทธิ์ กิจไพบูลทวี',
    '663011103|สต.66.1|ปวส.2|เทคโนโลยีวิศวกรรมซ่อมบำรุงอุตสาหกรรม|',
    '673010101|สชย.67.1(ทวิภาคี)|ปวส.2|เทคนิคเครื่องกล|นายเชษฐา ส่งพุ่ม',
    '673010204|สม.67.1|ปวส.2|เทคนิคการผลิต|นายสุรพัฒน์ คำจันทร์',
    '673010302|สช.67.1(ทวิภาคี)|ปวส.2|เทคนิคโลหะ|ว่าที่ร้อยตรีรัตนวิทย์ ชัยเสนา',
    '673011101|สทต.67.1|ปวส.2|เทคนิคอุตสาหกรรม|นายพรหม สอนมาลี',
    '673011102|สทต.67.2|ปวส.2|เทคนิคอุตสาหกรรม|นายภาณุพงศ์ พุแค',
    '673011103|สต.67.1|ปวส.2|เทคนิคอุตสาหกรรม|นายสันติ ปรางแก้ว',
    '673014301|สยฟ.67.1(ม.6ต่างสาขา)|ปวส.2|เทคนิคยานยนต์ไฟฟ้า|นายวิษณุ ทองมา',
    '683010101|สชย.68.1(ทวิภาคี)|ปวส.2|เทคนิคเครื่องกล|นายสมเกียรติ์ พันธุ์น้อย',
    '683010102|สย.68.1(ทวิภาคี)|ปวส.2|เทคนิคเครื่องกล|นายสมเกียรติ์ พันธุ์น้อย',
    '683010201|สกม.68.1|ปวส.2|เทคนิคการผลิต|นายจีรวัฒน์ วจีสัตย์',
    '683010202|สกม.68.2|ปวส.2|เทคนิคการผลิต|นายจีรวัฒน์ วจีสัตย์',
    '683010203|สกม.68.3(ทวิภาคี)|ปวส.2|เทคนิคการผลิต|นายประเสริฐ บรรจง',
    '683010204|สม.68.1|ปวส.2|เทคนิคการผลิต|นายภาณุวัฒน์ ศรีคำ',
    '683010205|สม.68.2|ปวส.2|เทคนิคการผลิต|นางสาวศิริลักษณ์ ตั้งจังตระกูล',
    '683010301|สชช.68.1(ทวิภาคี)|ปวส.2|เทคนิคโลหะ|นางสาวพรรณธร พลเคน',
    '683010302|สช.68.1(ทวิภาคี)|ปวส.2|เทคนิคโลหะ|นางสาวพรรณธร พลเคน',
    '683010401|สฟค.68.1|ปวส.2|ไฟฟ้า|นายวัชระ ศิริวงษ์',
    '683010402|สฟค.68.2|ปวส.2|ไฟฟ้า|นายเอกชัย สร้างคำ',
    '683010403|สฟค.68.3|ปวส.2|ไฟฟ้า|นายมงคล ผลพุด',
    '683010405|สฟ.68.1|ปวส.2|ไฟฟ้า|นายภาสรรค์ แก้ววิเศษ',
    '683010406|สฟ.68.2|ปวส.2|ไฟฟ้า|นายภาสรรค์ แก้ววิเศษ',
    '683010501|สออ.68.1|ปวส.2|เทคโนโลยีอิเล็กทรอนิกส์|นายมนูภัณฑ์ อยู่ยั่งยืน',
    '683010502|สอ.68.1|ปวส.2|เทคโนโลยีอิเล็กทรอนิกส์|นายมนูภัณฑ์ อยู่ยั่งยืน',
    '683011101|สทอ.68.1|ปวส.2|เทคนิคอุตสาหกรรม|นายสุรเดช สำเนียงเพราะ',
    '683011103|ทอ.68.1|ปวส.2|เทคนิคอุตสาหกรรม|นางสาววิภาวี สุวรรณรัตน์',
    '683011104|ทอ.68.2|ปวส.2|เทคนิคอุตสาหกรรม|นางสาวธนัชพร วงษ์มหา',
    '683012701|สมค.68.1(ทวิภาคี)|ปวส.2|เมคคาทรอนิกส์และหุ่นยนต์|นางสาวเมธิณี แสงประดิษฐ์',
    '683012702|สมค.68.2(ม.6ทวิภาคี)|ปวส.2|เมคคาทรอนิกส์และหุ่นยนต์|นางสาวอ่อนนุช ทองพูน',
    '683014301|สยฟ68.1(ม.6ทวิภาคี)|ปวส.2|เทคนิคยานยนต์ไฟฟ้า|นายภาคภูมิ ทับสีหา',
    '683020101|สบช.68.1|ปวส.2|การบัญชี|นางสาวปริสา เหลืองธรรมชาติ',
    '683020102|สบ.68.1|ปวส.2|การบัญชี|นางสาวกชรัตน์ แหวนทับทิม',
    '683020201|สกล.68.1|ปวส.2|การตลาด|นางสาวเบญจวรรณ ชูมงคล',
    '683020202|สก.68.1|ปวส.2|การตลาด|นางสาวเบญจวรรณ ชูมงคล',
    '683190101|สทส.68.1|ปวส.2|เทคโนโลยีสารสนเทศ|นายวิศรุต ไวโสภา',
    '683190102|สท.68.1|ปวส.2|เทคโนโลยีสารสนเทศ|นายวิศรุต ไวโสภา',
    '683190901|สทค.68.1|ปวส.2|เทคโนโลยีคอมพิวเตอร์|นายเอกราช เขียวทอง',
    '683190902|สค.68.1|ปวส.2|เทคโนโลยีคอมพิวเตอร์|นายกนก ทองเนื้อดี',
    '683191001|สทธ.68.1|ปวส.2|เทคโนโลยีธุรกิจดิจิทัล|นายสุรศักดิ์ มะหังสา',
    '683191003|สธ.68.1|ปวส.2|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร',
    '693010101|สชย.69.1(ทวิภาคี)|ปวส.1|เทคนิคเครื่องกล|นายชิตมงคล พงษ์สิงห์',
    '693010102|สย.69.1(ทวิภาคี)|ปวส.1|เทคนิคเครื่องกล|นายชิตมงคล พงษ์สิงห์',
    '693010201|สกม.69.1|ปวส.1|เทคนิคการผลิต|นายฉัตรชัย สมพงศ์',
    '693010203|สกม.69.3(ทวิภาคี)|ปวส.1|เทคนิคการผลิต|นายประเสริฐ บรรจง',
    '693010205|สม.69.1|ปวส.1|เทคนิคการผลิต|นายชายชาญ รอสูงเนิน',
    '693010301|สชช.69.1(ทวิภาคี)|ปวส.1|เทคนิคโลหะ|ว่าที่ร้อยตรีรัตนวิทย์ ชัยเสนา',
    '693010302|สช.69.1(ทวิภาคี)|ปวส.1|เทคนิคโลหะ|ว่าที่ร้อยตรีรัตนวิทย์ ชัยเสนา',
    '693010401|สฟค.69.1|ปวส.1|ไฟฟ้า|นายศุภเลิศ ฉายา',
    '693010402|สฟค.69.2|ปวส.1|ไฟฟ้า|นายองศา ลี้สมบูรณ์วงศ์',
    '693010403|สฟค.69.3|ปวส.1|ไฟฟ้า|นายองศา ลี้สมบูรณ์วงศ์',
    '693010404|สฟค.69.4|ปวส.1|ไฟฟ้า|นายเอกชัย สร้างคำ',
    '693010405|สฟค.69.5(ทวิภาคี)|ปวส.1|ไฟฟ้า|นายศุภเลิศ ฉายา',
    '693010406|สฟ.69.1|ปวส.1|ไฟฟ้า|นายมงคล ผลพุด;แพรมน จันทรจามร',
    '693010407|สฟ.69.2|ปวส.1|ไฟฟ้า|นางภัทราภรณ์ แก้วเกษการณ์',
    '693010408|สฟ.69.3|ปวส.1|ไฟฟ้า|นายวัชระ ศิริวงษ์',
    '693010501|สออ.69.1|ปวส.1|เทคโนโลยีอิเล็กทรอนิกส์|นายวรากร พรมจิ๋ว',
    '693010502|สอ.69.1|ปวส.1|เทคโนโลยีอิเล็กทรอนิกส์|นายศิริพงศ์ ชาลีน้อย',
    '693011101|สทอ.69.1|ปวส.1|เทคนิคอุตสาหกรรม|นายพรหม สอนมาลี',
    '693011102|สทอ.69.2(ผู้เข้าเรียน68)|ปวส.1|เทคนิคอุตสาหกรรม|นายสุรเดช สำเนียงเพราะ',
    '693011103|ทอ.69.1|ปวส.1|เทคนิคอุตสาหกรรม|นายสันติ ปรางแก้ว',
    '693012701|สมค.69.1(ทวิภาคี)|ปวส.1|เมคคาทรอนิกส์และหุ่นยนต์|นางสาวจิดาภา มะลิเสือ',
    '693012702|สมค.69.2(ม.6ทวิภาคี)|ปวส.1|เมคคาทรอนิกส์และหุ่นยนต์|นางสาวจิดาภา มะลิเสือ',
    '693014301|สยฟ.69.1(ทิวภาคี)|ปวส.1|เทคนิคยานยนต์ไฟฟ้า|นายภาคภูมิ ทับสีหา',
    '693020101|สบช.69.1|ปวส.1|การบัญชี|นางสาวณัฐณิชา รักภูมิ',
    '693020102|สบ.69.1|ปวส.1|การบัญชี|นางวทันยา พลายละหาร',
    '693020103|สบ.69.2(ผู้เข้าเรียน68)|ปวส.1|การบัญชี|นางสาวกชรัตน์ แหวนทับทิม',
    '693020201|สกล.69.1|ปวส.1|การตลาด|นางสาวเบญจวรรณ ชูมงคล',
    '693020202|สก.69.1|ปวส.1|การตลาด|นางสาวสุนิสา อ่อนสิงห์',
    '693190101|สทส.69.1|ปวส.1|เทคโนโลยีสารสนเทศ|นางสาวอรอุมา ปลื้มจิตร์',
    '693190102|สท.69.1|ปวส.1|เทคโนโลยีสารสนเทศ|นางสาวอรอุมา ปลื้มจิตร์',
    '693190901|สทค.69.1|ปวส.1|เทคโนโลยีคอมพิวเตอร์|นายวสุภัทร กุลเมือง',
    '693190902|สค.69.1|ปวส.1|เทคโนโลยีคอมพิวเตอร์|นายวสุภัทร กุลเมือง',
    '693191001|สทธ.69.1|ปวส.1|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร;กฤตยาภรณ์ ต้องประสงค์',
    '693191002|สทธ.69.2(ทวิภาคี)|ปวส.1|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร',
    '693191003|สธ.69.1|ปวส.1|เทคโนโลยีธุรกิจดิจิทัล|นางสาวเมธาวี สุมโนจิตราภรณ์;วิกรม จิตรัก',
    '693191004|สทธ.69.3|ปวส.1|เทคโนโลยีธุรกิจดิจิทัล|นางสาวผ่องพรรณ จันทร์สมร'
  ];
  // สาขาวิชาตามหลักสูตร -> ชื่อแผนกวิชาในระบบ
  var COURSE_DEPT = {
    'ยานยนต์': 'ช่างยนต์', 'เทคนิคเครื่องกล': 'ช่างยนต์',
    'เครื่องมือกล': 'ช่างกลโรงงาน', 'เทคนิคการผลิต': 'ช่างกลโรงงาน',
    'โครงสร้าง': 'ช่างเชื่อมโลหะ', 'เทคนิคโลหะ': 'ช่างเชื่อมโลหะ',
    'ไฟฟ้ากำลัง': 'ช่างไฟฟ้ากำลัง', 'ช่างไฟฟ้า': 'ช่างไฟฟ้ากำลัง', 'ไฟฟ้า': 'ช่างไฟฟ้ากำลัง', 'ไฟฟ้าการควบคุมทางอุตสาหกรรม': 'ช่างไฟฟ้ากำลัง',
    'อิเล็กทรอนิกส์': 'ช่างอิเล็กทรอนิกส์', 'เทคโนโลยีอิเล็กทรอนิกส์': 'ช่างอิเล็กทรอนิกส์',
    'คอมพิวเตอร์ธุรกิจ': 'เทคโนโลยีธุรกิจดิจิทัล',
    'ซ่อมบำรุงอุตสาหกรรม': 'ช่างซ่อมบำรุง', 'เทคนิคอุตสาหกรรม': 'ช่างซ่อมบำรุง', 'เทคโนโลยีวิศวกรรมซ่อมบำรุงอุตสาหกรรม': 'ช่างซ่อมบำรุง',
    'เทคนิคยานยนต์ไฟฟ้า': 'ยานยนต์ไฟฟ้า', 'ช่างเทคนิคคอมพิวเตอร์': 'เทคโนโลยีคอมพิวเตอร์'
  };
  var GROUPS = GROUP_DATA.map(function (l) {
    var a = l.split('|');
    return { code: a[0], name: a[1], level: a[2], course: a[3], dept: COURSE_DEPT[a[3]] || a[3], advisors: a[4] ? a[4].split(';') : [] };
  });
  function groupKey(v) { return String(v || '').replace(/\s+/g, '').replace(/\(.*?\)/g, ''); }
  // ค้นหากลุ่มเรียนด้วยรหัสกลุ่ม (เช่น 692010101) หรือชื่อย่อ (เช่น ชย.69.1)
  function groupByCode(v) {
    v = String(v || '').trim();
    if (!v) return null;
    var i;
    for (i = 0; i < GROUPS.length; i++) if (GROUPS[i].code === v || GROUPS[i].name === v) return GROUPS[i];
    var k = groupKey(v);
    for (i = 0; i < GROUPS.length; i++) if (groupKey(GROUPS[i].name) === k) return GROUPS[i];
    return null;
  }
  // ชื่อบุคคลสำหรับเปรียบเทียบ: ตัดช่องว่างและคำนำหน้าชื่อ
  function nameKey(n) {
    return String(n || '').replace(/\s+/g, '').replace(/^(ว่าที่ร้อยตรีหญิง|ว่าที่ร้อยตรี|ว่าที่ร\.ต\.หญิง|ว่าที่ร\.ต\.|ดร\.|นางสาว|น\.ส\.|นาย|นาง|ครู)/, '');
  }

  // เกณฑ์เหรียญเริ่มต้น (ปรับได้ในเมนู ตั้งค่าระบบ)
  var DEFAULT_MINS = { bronze: 40, silver: 60, gold: 80 };
  var MEDALS = [
    { key: 'bronze', code: 'B', name: 'เหรียญทองแดง', full: 'ระดับเหรียญทองแดง', min: 40, title: 'ผู้มีความประพฤติดี มีจิตอาสา' },
    { key: 'silver', code: 'S', name: 'เหรียญเงิน',   full: 'ระดับเหรียญเงิน',   min: 60, title: 'แบบอย่างที่ดีด้านคุณธรรมจริยธรรม' },
    { key: 'gold',   code: 'G', name: 'เหรียญทอง',    full: 'ระดับเหรียญทอง', min: 80, title: 'สุดยอดเยาวชนต้นแบบ ทำดีมีเกียรติ' }
  ];

  // ค่าเริ่มต้นของเกียรติบัตร (แก้ไขได้ในเมนู ตั้งค่าระบบ > เกียรติบัตร)
  var DEFAULT_CERT = {
    template: 'classic',
    title: 'เกียรติบัตร',
    subtitle: 'โครงการคนดีศรีท่าหลวง “ทำดีมีเกียรติ”',
    intro: 'ขอมอบเกียรติบัตรฉบับนี้ไว้เพื่อแสดงว่า',
    body: 'นักเรียน/นักศึกษาระดับชั้น {level} แผนกวิชา{dept}',
    achievement: 'ได้รับรางวัล {medal}',
    reason: 'สะสมแต้มความดีครบ {min} แต้ม เป็น “{title}”',
    blessing: 'ขอให้มีความสุข ความเจริญ และเป็นแบบอย่างที่ดีสืบไป',
    directorName: '',
    directorTitle: 'ผู้อำนวยการวิทยาลัยเทคนิคท่าหลวงซิเมนต์ไทยอนุสรณ์',
    signature: '',
    showQr: true
  };
  var CERT_FIELDS = Object.keys(DEFAULT_CERT);
  var TEMPLATES = [
    { id: 'classic', name: 'คลาสสิก ทอง-แดง' },
    { id: 'royal',   name: 'ราชพฤกษ์ น้ำเงิน-ทอง' },
    { id: 'modern',  name: 'โมเดิร์น แถบสี' },
    { id: 'thai',    name: 'ลายไทยประยุกต์' }
  ];

  var ROLES = { student: 'นักเรียน/นักศึกษา', teacher: 'ครูที่ปรึกษา/ครูผู้สอน', exec: 'คณะผู้บริหาร', staff: 'บุคลากร/เจ้าหน้าที่', admin: 'ผู้ดูแลระบบ' };
  // บทบาทที่สะสมแต้มความดีได้ (ทุกคนยกเว้นบัญชีผู้ดูแลระบบ)
  var MEMBER_ROLES = ['student', 'teacher', 'exec', 'staff'];
  var STAFF_ROLES = ['teacher', 'exec', 'staff'];
  // สิทธิ์อนุมัติรายงานความดี มี 5 สิทธิ์: 4 ตำแหน่งนี้ (ตำแหน่งละ 1 คน) + ผู้ดูแลระบบ
  var POSITIONS = {
    activity: 'หัวหน้างานกิจกรรม',
    vec: 'หัวหน้างาน อวท.',
    deputy: 'รองผู้อำนวยการฝ่ายกิจการนักเรียนนักศึกษา',
    director: 'ผู้อำนวยการ'
  };
  function isApprover(u) { return !!u && (u.role === 'admin' || (STAFF_ROLES.indexOf(u.role) >= 0 && !!POSITIONS[u.position])); }
  function approverTitle(u) { return u.role === 'admin' && !POSITIONS[u.position] ? ROLES.admin : (POSITIONS[u.position] || ''); }
  var STATUS = { pending: 'รอตรวจสอบ', approved: 'อนุมัติแล้ว', returned: 'ส่งกลับแก้ไข' };

  // โครงสร้างตาราง (ชื่อคอลัมน์ใน Google Sheets)
  var SCHEMA = {
    users: ['id', 'name', 'role', 'dept', 'level', 'advisorId', 'passHash', 'active', 'createdAt', 'qrVer', 'portfolio', 'group', 'position'],
    deeds: ['id', 'studentId', 'studentName', 'dept', 'level', 'date', 'category', 'points', 'detail', 'impact',
            'learned', 'imageUrl', 'status', 'recordedById', 'recordedByName', 'reviewNote', 'reviewedBy',
            'createdAt', 'updatedAt', 'year'],
    settings: ['id', 'value', 'updatedAt']
  };

  /* ---------------- SHA-256 (pure JS ใช้ได้ทั้งเบราว์เซอร์และ Apps Script) ---------------- */
  var K256 = (function () {
    var k = [], n = 2, found = 0;
    function isPrime(x) { for (var i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; }
    while (found < 64) { if (isPrime(n)) { k[found++] = (Math.pow(n, 1 / 3) % 1) * 4294967296 | 0; } n++; }
    return k;
  })();
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  function sha256(msg) {
    var s = unescape(encodeURIComponent(String(msg)));
    var l = s.length, words = [], i;
    for (i = 0; i < l; i++) words[i >> 2] |= (s.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
    words[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
    var total = (((l + 8) >> 6) + 1) * 16;
    for (i = 0; i < total; i++) words[i] = words[i] | 0;
    words[total - 1] = l * 8;
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    for (var j = 0; j < total; j += 16) {
      var W = words.slice(j, j + 16);
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var t = 0; t < 64; t++) {
        if (t >= 16) {
          var w15 = W[t - 15], w2 = W[t - 2];
          W[t] = (W[t - 16] + (rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3)) + W[t - 7] +
                  (rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10))) | 0;
        }
        var t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K256[t] + W[t]) | 0;
        var t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (i = 0; i < 8; i++) out += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return out;
  }

  /* ---------------- ฟังก์ชันช่วยทั่วไป ---------------- */
  function catById(id) { for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i]; return null; }
  function medalByKey(k) { for (var i = 0; i < MEDALS.length; i++) if (MEDALS[i].key === k || MEDALS[i].code === k) return MEDALS[i]; return null; }
  function medalOf(points) { var m = null; for (var i = 0; i < MEDALS.length; i++) if (points >= MEDALS[i].min) m = MEDALS[i]; return m; }
  function nextMedal(points) { for (var i = 0; i < MEDALS.length; i++) if (points < MEDALS[i].min) return MEDALS[i]; return null; }
  function unlockedMedals(points) { return MEDALS.filter(function (m) { return points >= m.min; }); }
  function hashPassword(id, pw) { return sha256('tldee|' + String(id) + '|' + String(pw)); }
  function sign(secret, s) { return sha256(secret + '|' + s).slice(0, 8).toUpperCase(); }
  // รหัสเกียรติบัตรแยกตามปีการศึกษา: TLC-CERT-<ระดับ>-<ปี>-<รหัสนักศึกษา>-<ลายเซ็น>
  function certCode(secret, studentId, medalKey, year) {
    var m = medalByKey(medalKey);
    if (!year) return 'TLC-CERT-' + m.code + '-' + studentId + '-' + sign(secret, 'CERT|' + m.code + '|' + studentId);
    return 'TLC-CERT-' + m.code + '-' + year + '-' + studentId + '-' + sign(secret, 'CERT|' + m.code + '|' + year + '|' + studentId);
  }
  function portCode(secret, studentId, ymd) {
    return 'TLC-PORT-' + studentId + '-' + ymd + '-' + sign(secret, 'PORT|' + studentId + '|' + ymd);
  }
  function qrSig(secret, id, ver) { return sha256(secret + '|QR|' + String(id).toLowerCase() + '|' + (ver || '0')).slice(0, 12); }
  function ymdNow() { var d = new Date(); return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
  function newId(prefix) { return prefix + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 46656).toString(36).toUpperCase(); }
  function str(v, max) { v = (v === null || v === undefined) ? '' : String(v).trim(); return max ? v.slice(0, max) : v; }

  // นำการตั้งค่า (แผนกวิชา / เกณฑ์เหรียญ) มาใช้กับตัวแปรส่วนกลาง
  function applySettings(s) {
    s = s || {};
    var d = (s.depts && s.depts.length) ? s.depts : DEFAULT_DEPTS;
    DEPTS.splice.apply(DEPTS, [0, DEPTS.length].concat(d));
    var mins = s.medals || DEFAULT_MINS;
    MEDALS.forEach(function (m) { m.min = Number(mins[m.key]) || DEFAULT_MINS[m.key]; });
    var cats = (s.cats && s.cats.length) ? s.cats : DEFAULT_CATS;
    CATEGORIES.splice.apply(CATEGORIES, [0, CATEGORIES.length].concat(cats.map(function (c) { return JSON.parse(JSON.stringify(c)); })));
    var b = s.brand || {};
    Object.keys(DEFAULT_BRAND).forEach(function (k) { BRAND[k] = b[k] ? b[k] : DEFAULT_BRAND[k]; });
    var t = s.theme || {};
    Object.keys(DEFAULT_THEME).forEach(function (k) { THEME[k] = /^#[0-9a-fA-F]{6}$/.test(t[k] || '') ? t[k] : DEFAULT_THEME[k]; });
    YEAR.current = Number(s.year && s.year.current) || academicYear();
    medalByKey('gold').full = 'ระดับเหรียญทอง (' + BRAND.appName + ')';
    if (typeof API_EXPORT !== 'undefined') { API_EXPORT.COLLEGE = BRAND.college; API_EXPORT.APP_NAME = BRAND.appName; API_EXPORT.APP_SLOGAN = BRAND.slogan; }
  }
  function certSettings(s) {
    var c = {}, src = (s && s.cert) || {};
    CERT_FIELDS.forEach(function (k) { c[k] = src[k] !== undefined ? src[k] : DEFAULT_CERT[k]; });
    return c;
  }

  /* =====================================================================
   * createApi(db, env)
   *  db  : { rows(table), insert(table,obj), update(table,id,patch), version(), bump(), [bulk(table,inserts,patches)] }
   *  env : { secret(), saveImage(dataUrl, name) -> url }
   * ===================================================================== */
  function createApi(db, env) {
    var SETTINGS = {};
    function nowIso() { return new Date().toISOString(); }
    function fail(msg) { var e = new Error(msg); e.isApi = true; throw e; }
    function users() { return db.rows('users'); }
    function deeds() { return db.rows('deeds'); }
    function findUser(id) {
      id = str(id).toLowerCase();
      var list = users();
      for (var i = 0; i < list.length; i++) if (String(list[i].id).toLowerCase() === id) return list[i];
      return null;
    }
    // เข้าสู่ระบบ/สแกน QR: ค้นหาแถวเดียวในชีต (เร็ว) ถ้าไม่พบค่อยค้นแบบเดิมทั้งชีต
    function findUserFast(id) {
      if (db.findById) { var f = db.findById('users', str(id)); if (f && String(f.id).toLowerCase() === str(id).toLowerCase()) return f; }
      return findUser(id);
    }
    function findDeed(id) { var l = deeds(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
    function isActive(u) { return String(u.active) !== '0' && String(u.active).toLowerCase() !== 'false'; }

    function loadSettings() {
      var s = {};
      (db.rows('settings') || []).forEach(function (r) { try { s[r.id] = JSON.parse(r.value); } catch (e) {} });
      SETTINGS = s;
      applySettings(s);
      return s;
    }
    function setSetting(key, value) {
      var rows = db.rows('settings'), v = JSON.stringify(value), t = nowIso();
      for (var i = 0; i < rows.length; i++) if (rows[i].id === key) { db.update('settings', key, { value: v, updatedAt: t }); SETTINGS[key] = value; return; }
      db.insert('settings', { id: key, value: v, updatedAt: t });
      SETTINGS[key] = value;
    }
    function bulk(table, inserts, patches) {
      if (db.bulk) return db.bulk(table, inserts, patches);
      Object.keys(patches).forEach(function (id) { db.update(table, id, patches[id]); });
      inserts.forEach(function (o) { db.insert(table, o); });
    }

    function makeToken(u) {
      var exp = Date.now() + 7 * 864e5;
      var body = encodeURIComponent(u.id) + '~' + exp;
      return body + '~' + sha256(env.secret() + '|tok|' + body).slice(0, 40);
    }
    function auth(p, roles) {
      var parts = str(p.token).split('~');
      if (parts.length !== 3) fail('กรุณาเข้าสู่ระบบ');
      var body = parts[0] + '~' + parts[1];
      if (sha256(env.secret() + '|tok|' + body).slice(0, 40) !== parts[2]) fail('เซสชันไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่');
      if (Number(parts[1]) < Date.now()) fail('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
      var u = findUser(decodeURIComponent(parts[0]));
      if (!u || !isActive(u)) fail('ไม่พบบัญชีผู้ใช้หรือบัญชีถูกระงับ');
      // 'approver' = ผู้มีสิทธิ์อนุมัติ (ผู้ดูแลระบบ + 4 ตำแหน่ง)
      if (roles && roles.indexOf(u.role) < 0 && !(roles.indexOf('approver') >= 0 && isApprover(u))) fail('คุณไม่มีสิทธิ์ใช้งานส่วนนี้');
      return u;
    }
    function publicUser(u) {
      return { id: u.id, name: u.name, role: u.role, dept: u.dept, level: u.level, advisorId: u.advisorId, group: u.group || '', active: isActive(u),
               position: POSITIONS[u.position] ? u.position : '', approver: isApprover(u) };
    }
    function reviewerName(u) { var t = approverTitle(u); return t && t !== u.name ? u.name + ' (' + t + ')' : u.name; }
    function roleMap() { var m = {}; users().forEach(function (u) { m[u.id] = u.role; }); return m; }
    /* ---------- ปีการศึกษา ---------- */
    function curYear() { return YEAR.current; }
    function deedYear(d) { return Number(d.year) || academicYear(d.date || d.createdAt); }
    // ปีที่ร้องขอ: ตัวเลข พ.ศ. หรือ 'all' (ทุกปี) — ค่าเริ่มต้น = ปีการศึกษาปัจจุบัน
    function yr(p) {
      var y = p && p.year;
      if (y === 'all') return 'all';
      y = Number(y);
      return y >= 2400 && y <= 2700 ? y : curYear();
    }
    function inYear(d, y) { return y === 'all' || deedYear(d) === y; }
    function yearsList() {
      var s = {}; s[curYear()] = 1;
      deeds().forEach(function (d) { s[deedYear(d)] = 1; });
      return Object.keys(s).map(Number).sort(function (a, b) { return b - a; });
    }
    function pointsMap(y) {
      var m = {}; y = y || curYear();
      deeds().forEach(function (d) { if (d.status === 'approved' && inYear(d, y)) m[d.studentId] = (m[d.studentId] || 0) + Number(d.points || 0); });
      return m;
    }
    function countMap(y) {
      var m = {}; y = y || curYear();
      deeds().forEach(function (d) { if (d.status === 'approved' && inYear(d, y)) m[d.studentId] = (m[d.studentId] || 0) + 1; });
      return m;
    }
    function teacherNames() {
      var m = {};
      users().forEach(function (u) { if (u.role !== 'student') m[u.id] = u.name; });
      return m;
    }
    function studentView(u, pts, cnt, tnames) {
      var p = pts[u.id] || 0, md = medalOf(p), nx = nextMedal(p);
      return {
        id: u.id, name: u.name, dept: u.dept, level: u.level, advisorId: u.advisorId, role: u.role, position: POSITIONS[u.position] ? u.position : '',
        group: u.group || '', groupName: (groupByCode(u.group) || {}).name || '',
        advisorName: (tnames && tnames[u.advisorId]) || '', points: p, count: (cnt && cnt[u.id]) || 0,
        medal: md ? md.key : '', next: nx ? nx.key : '', need: nx ? nx.min - p : 0
      };
    }
    function students(y) {
      var pts = pointsMap(y), cnt = countMap(y), tn = teacherNames();
      return users().filter(function (u) { return u.role === 'student' && isActive(u); })
        .map(function (u) { return studentView(u, pts, cnt, tn); });
    }
    // ครู / ผู้บริหาร / บุคลากร ที่สะสมแต้มความดี
    function staffMembers(y) {
      var pts = pointsMap(y), cnt = countMap(y);
      return users().filter(function (u) { return STAFF_ROLES.indexOf(u.role) >= 0 && isActive(u); })
        .map(function (u) { return studentView(u, pts, cnt, null); });
    }
    function staffSummary(approved, y) {
      var rm = roleMap(), list = approved.filter(function (d) { return STAFF_ROLES.indexOf(rm[d.studentId]) >= 0; });
      var part = {}, pts = 0;
      list.forEach(function (d) { part[d.studentId] = 1; pts += Number(d.points || 0); });
      var mem = staffMembers(y);
      return {
        approved: list.length, points: pts, participants: Object.keys(part).length, members: mem.length,
        top: mem.filter(function (s) { return s.points > 0; }).sort(function (a, b) { return b.points - a.points || b.count - a.count; }).slice(0, 5)
          .map(function (s) { return { id: s.id, name: s.name, dept: s.dept, role: s.role, position: s.position, points: s.points, count: s.count, medal: s.medal }; })
      };
    }
    // แยกรายการความดีของนักเรียน/นักศึกษา ออกจากของบุคลากร (สถิตินักศึกษาเดิมไม่ปนกัน)
    function studentDeedsOnly(list) {
      var rm = roleMap();
      return list.filter(function (d) { var r = rm[d.studentId]; return !r || r === 'student'; });
    }
    function feedItem(d) {
      return {
        id: d.id, studentId: d.studentId, studentName: d.studentName, dept: d.dept, level: d.level, date: d.date,
        category: d.category, points: Number(d.points || 0), detail: d.detail, impact: d.impact, learned: d.learned,
        imageUrl: d.imageUrl, status: d.status, recordedByName: d.recordedByName, reviewNote: d.reviewNote,
        reviewedBy: d.reviewedBy, createdAt: d.createdAt, updatedAt: d.updatedAt, year: deedYear(d)
      };
    }
    function byNewest(a, b) {
      var x = (b.date || '') + (b.updatedAt || ''), y = (a.date || '') + (a.updatedAt || '');
      return x < y ? -1 : x > y ? 1 : 0;
    }
    function aggregate(list) {
      var dept = {}, cat = {};
      DEPTS.forEach(function (n) { dept[n] = { count: 0, points: 0 }; });
      CATEGORIES.forEach(function (c) { cat[c.id] = { count: 0, points: 0 }; });
      list.forEach(function (d) {
        if (!dept[d.dept]) dept[d.dept] = { count: 0, points: 0 };
        dept[d.dept].count++; dept[d.dept].points += Number(d.points || 0);
        if (cat[d.category]) { cat[d.category].count++; cat[d.category].points += Number(d.points || 0); }
      });
      return { dept: dept, cat: cat };
    }
    // ชื่อแผนกมาตรฐาน: รวมชื่อที่เขียนต่างกัน (เช่น "ไฟฟ้ากำลัง" = "ช่างไฟฟ้ากำลัง", "สาขาวิชาการบัญชี" = "การบัญชี")
    var NO_DEPT = 'ไม่ระบุแผนกวิชา';
    function deptKey(n) { return str(n).replace(/^(แผนกวิชา|สาขาวิชา|แผนก|สาขา)\s*/, '').replace(/^ช่าง\s*/, '').replace(/\s+/g, ''); }
    function canonDept(n) {
      n = str(n); if (!n) return NO_DEPT;
      var k = deptKey(n);
      for (var i = 0; i < DEPTS.length; i++) if (deptKey(DEPTS[i]) === k) return DEPTS[i];
      return n;
    }
    // สรุปรายแผนกวิชา: นับตามแผนกปัจจุบันของนักศึกษา (ไม่ใช่ชื่อแผนกที่ติดมากับรายการตอนบันทึก)
    function deptStats(approved, studs) {
      var cur = {}, rows = {};
      users().forEach(function (u) { if (u.role === 'student') cur[u.id] = canonDept(u.dept); });
      var row = function (n) { return rows[n] || (rows[n] = { name: n, members: 0, people: 0, count: 0, points: 0, medals: 0, _p: {} }); };
      DEPTS.forEach(row);
      studs.forEach(function (s) { var r = row(canonDept(s.dept)); r.members++; r.medals += unlockedMedals(s.points).length; });
      approved.forEach(function (d) {
        var r = row(cur[d.studentId] || canonDept(d.dept));
        r.count++; r.points += Number(d.points || 0); r._p[d.studentId] = 1;
      });
      var list = Object.keys(rows).map(function (k) { var r = rows[k]; r.people = Object.keys(r._p).length; delete r._p; return r; })
        .filter(function (r) { return r.members || r.count || DEPTS.indexOf(r.name) >= 0; })
        .sort(function (a, b) { return b.points - a.points || b.count - a.count || b.members - a.members || (a.name < b.name ? -1 : 1); });
      var obj = {};
      list.forEach(function (r) { obj[r.name] = { count: r.count, points: r.points }; });
      return { list: list, obj: obj };
    }
    function certCounts(studs) {
      var c = { bronze: 0, silver: 0, gold: 0, total: 0 };
      studs.forEach(function (s) { unlockedMedals(s.points).forEach(function (m) { c[m.key]++; c.total++; }); });
      return c;
    }
    function validDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s); }
    function validId(id) { return /^[0-9A-Za-z\-_.]{2,20}$/.test(id); }
    function resolveAdvisor(v) {
      v = str(v);
      if (!v) return '';
      var t = findUser(v);
      if (t && t.role !== 'student') return t.id;
      var list = users();
      for (var i = 0; i < list.length; i++) if (list[i].role !== 'student' && str(list[i].name) === v) return list[i].id;
      var k = nameKey(v);
      for (i = 0; i < list.length; i++) if (list[i].role !== 'student' && k && nameKey(list[i].name) === k) return list[i].id;
      return null;
    }

    /* ---------- กลุ่มเรียน -> ครูที่ปรึกษา ---------- */
    // ดัชนีชื่อครู (ตัดคำนำหน้า/ช่องว่าง) -> รหัสครู
    function teacherIndex() {
      var m = {};
      users().forEach(function (u) { if (u.role !== 'student' && isActive(u)) { var k = nameKey(u.name); if (k && !m[k]) m[k] = u.id; } });
      return m;
    }
    function groupAdvisorIds(g, idx) {
      var out = [];
      (g ? g.advisors : []).forEach(function (n) { var id = idx[nameKey(n)]; if (id && out.indexOf(id) < 0) out.push(id); });
      return out;
    }
    // ครูที่ปรึกษาของกลุ่ม: ถ้าครูปัจจุบันเป็นหนึ่งในครูของกลุ่มอยู่แล้วให้คงไว้ ไม่เช่นนั้นใช้ครูคนแรกของกลุ่ม
    function groupAdvisor(g, cur, idx) {
      var ids = groupAdvisorIds(g, idx || teacherIndex());
      return cur && ids.indexOf(cur) >= 0 ? cur : (ids[0] || '');
    }
    // กลุ่มเรียนที่เป็นไปได้ของนักศึกษา (ระดับชั้น + แผนกวิชาตรงกัน, เลือกรุ่นปีที่ตรงกับระดับชั้นก่อน)
    function groupCandidates(u) {
      var dk = deptKey(u.dept);
      if (!dk || LEVELS.indexOf(u.level) < 0) return [];
      var list = GROUPS.filter(function (g) { return g.level === u.level && (deptKey(g.dept) === dk || deptKey(g.course) === dk); });
      var n = Number(String(u.level).slice(-1)), cohort = String((curYear() - n + 1) % 100);
      var same = list.filter(function (g) { return g.code.slice(0, 2) === cohort; });
      return same.length ? same : list;
    }
    function guessGroup(u, idx) {
      var g = groupByCode(u.group);
      if (g) return { group: g };
      var c = groupCandidates(u);
      if (c.length === 1) return { group: c[0] };
      if (u.advisorId) {
        var hit = c.filter(function (x) { return groupAdvisorIds(x, idx).indexOf(u.advisorId) >= 0; });
        if (hit.length === 1) return { group: hit[0] };
      }
      // ระบุกลุ่มไม่ได้ แต่ทุกกลุ่มที่เป็นไปได้มีครูที่ปรึกษาหลักคนเดียวกัน -> ใช้ครูคนนั้นได้
      var firsts = {};
      c.forEach(function (x) { firsts[groupAdvisorIds(x, idx)[0] || ''] = 1; });
      var keys = Object.keys(firsts);
      return { group: null, candidates: c, advisorId: keys.length === 1 && keys[0] ? keys[0] : '' };
    }
    function groupList(idx) {
      idx = idx || teacherIndex();
      return GROUPS.map(function (g) {
        return { code: g.code, name: g.name, level: g.level, course: g.course, dept: canonDept(g.dept), advisors: g.advisors.slice(), advisorId: groupAdvisorIds(g, idx)[0] || '' };
      });
    }
    function qrItem(u) { return { id: u.id, name: u.name, dept: u.dept, level: u.level, sig: qrSig(env.secret(), u.id, u.qrVer) }; }

    var H = {
      version: function () { return { version: db.version() }; },

      config: function () {
        return {
          teachers: users().filter(function (u) { return u.role === 'teacher' && isActive(u); })
            .map(function (u) { return { id: u.id, name: u.name, dept: u.dept }; }),
          depts: DEPTS.slice(),
          groups: groupList(),
          medals: { bronze: medalByKey('bronze').min, silver: medalByKey('silver').min, gold: medalByKey('gold').min },
          cert: certSettings(SETTINGS),
          cats: CATEGORIES.map(function (c) { return JSON.parse(JSON.stringify(c)); }),
          brand: JSON.parse(JSON.stringify(BRAND)),
          theme: JSON.parse(JSON.stringify(THEME)),
          year: { current: curYear(), list: yearsList() }
        };
      },

      saveSettings: function (p) {
        auth(p, ['admin']);
        if (p.depts) {
          var seen = {}, list = [];
          p.depts.forEach(function (d) { d = str(d, 80); if (d && !seen[d]) { seen[d] = 1; list.push(d); } });
          if (!list.length) fail('ต้องมีแผนกวิชาอย่างน้อย 1 แผนก');
          setSetting('depts', list);
        }
        if (p.medals) {
          var b = Math.round(Number(p.medals.bronze)), s = Math.round(Number(p.medals.silver)), g = Math.round(Number(p.medals.gold));
          if (!(b > 0 && s > b && g > s)) fail('เกณฑ์แต้มต้องเรียงจากน้อยไปมาก: ทองแดง < เงิน < ทอง');
          setSetting('medals', { bronze: b, silver: s, gold: g });
        }
        if (p.cert) {
          var cur = certSettings(SETTINGS), c = {};
          CERT_FIELDS.forEach(function (k) {
            var v = p.cert[k] !== undefined ? p.cert[k] : cur[k];
            c[k] = k === 'showQr' ? (v === true || v === 'true' || v === '1') : str(v, k === 'signature' ? 300000 : 400);
          });
          if (!TEMPLATES.some(function (t) { return t.id === c.template; })) c.template = 'classic';
          if (c.signature.indexOf('data:image') === 0) c.signature = env.saveImage(c.signature, 'signature_' + Date.now());
          setSetting('cert', c);
        }
        if (p.cats) {
          var ids = {}, cats = [];
          p.cats.forEach(function (c, i) {
            var name = str(c.name, 120), short = str(c.short, 40) || name.slice(0, 30), pts = Math.round(Number(c.points));
            if (!name) fail('หมวดหมู่ลำดับที่ ' + (i + 1) + ' ยังไม่มีชื่อ');
            if (!(pts >= 1 && pts <= 100)) fail('แต้มของหมวด "' + short + '" ต้องอยู่ระหว่าง 1–100');
            var id = /^[a-z0-9_]{2,24}$/.test(str(c.id)) ? str(c.id) : 'c' + Date.now().toString(36) + i;
            if (ids[id]) id = id + i;
            ids[id] = 1;
            cats.push({ id: id, name: name, short: short, points: pts,
              icon: CAT_ICONS.indexOf(c.icon) >= 0 ? c.icon : 'star',
              color: /^#[0-9a-fA-F]{6}$/.test(str(c.color)) ? str(c.color) : '#14244B',
              active: c.active !== false });
          });
          // หมวดที่เคยมีรายการบันทึกแล้วห้ามลบ (ให้ปิดใช้งานแทน) เพื่อไม่ให้ประวัติเสียหาย
          var used = {}; deeds().forEach(function (d) { used[d.category] = 1; });
          CATEGORIES.forEach(function (old) {
            if (!ids[old.id] && used[old.id]) { var k = JSON.parse(JSON.stringify(old)); k.active = false; cats.push(k); }
          });
          if (!cats.some(function (c) { return c.active; })) fail('ต้องมีหมวดหมู่ที่เปิดใช้งานอย่างน้อย 1 หมวด');
          setSetting('cats', cats);
        }
        if (p.brand) {
          var br = { college: str(p.brand.college, 150), appName: str(p.brand.appName, 60), slogan: str(p.brand.slogan, 80), logo: str(p.brand.logo, 400000) };
          if (!br.college || !br.appName) fail('กรุณากรอกชื่อสถานศึกษาและชื่อระบบ');
          if (br.logo.indexOf('data:image') === 0) br.logo = env.saveImage(br.logo, 'logo_' + Date.now());
          setSetting('brand', br);
        }
        if (p.theme) {
          var th = {};
          Object.keys(DEFAULT_THEME).forEach(function (k) {
            var v = str(p.theme[k]);
            if (!/^#[0-9a-fA-F]{6}$/.test(v)) fail('รหัสสีไม่ถูกต้อง');
            th[k] = v;
          });
          setSetting('theme', th);
        }
        if (p.year) {
          var cy = Math.round(Number(p.year.current));
          if (!(cy >= 2500 && cy <= 2700)) fail('ปีการศึกษาไม่ถูกต้อง (ใช้ พ.ศ. เช่น 2569)');
          setSetting('year', { current: cy });
        }
        db.bump();
        loadSettings();
        return H.config();
      },

      register: function (p) {
        var id = str(p.id, 20), name = str(p.name, 120), pw = String(p.password || '');
        if (!validId(id)) fail('รหัสนักศึกษาต้องเป็นตัวเลข/อักษรอังกฤษ 2–20 ตัว');
        if (name.length < 3) fail('กรุณากรอกชื่อ-นามสกุล');
        if (pw.length < 4) fail('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
        if (DEPTS.indexOf(p.dept) < 0) fail('กรุณาเลือกแผนกวิชา');
        if (LEVELS.indexOf(p.level) < 0) fail('กรุณาเลือกระดับชั้น');
        if (findUser(id)) fail('รหัสนี้ลงทะเบียนแล้ว หากลืมรหัสผ่านโปรดติดต่อครูที่ปรึกษา');
        var g = groupByCode(p.group);
        if (str(p.group) && !g) fail('ไม่พบกลุ่มเรียนที่เลือก');
        var u = { id: id, name: name, role: 'student', dept: p.dept, level: p.level, group: g ? g.code : '',
                  advisorId: (g && groupAdvisor(g, str(p.advisorId, 20))) || str(p.advisorId, 20),
                  passHash: hashPassword(id, pw), active: '1', createdAt: nowIso(), qrVer: '0' };
        db.insert('users', u); db.bump();
        return { token: makeToken(u), user: publicUser(u) };
      },

      login: function (p) {
        var u = findUserFast(p.id);
        if (!u || u.passHash !== hashPassword(u.id, String(p.password || ''))) fail('รหัสผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
        if (!isActive(u)) fail('บัญชีนี้ถูกระงับการใช้งาน');
        return { token: makeToken(u), user: publicUser(u) };
      },

      qrLogin: function (p) {
        var u = findUserFast(p.id);
        if (!u || u.role !== 'student' || qrSig(env.secret(), u.id, u.qrVer) !== str(p.sig).toLowerCase()) fail('QR Code ไม่ถูกต้องหรือถูกยกเลิกแล้ว');
        if (!isActive(u)) fail('บัญชีนี้ถูกระงับการใช้งาน');
        return { token: makeToken(u), user: publicUser(u) };
      },

      qrCodes: function (p) {
        var u = auth(p);
        if (u.role === 'student') return [qrItem(u)];
        var ids = p.ids ? p.ids.map(function (x) { return String(x).toLowerCase(); }) : null;
        return users().filter(function (s) {
          return s.role === 'student' && isActive(s) && (!ids || ids.indexOf(String(s.id).toLowerCase()) >= 0);
        }).map(qrItem);
      },

      resetQr: function (p) {
        auth(p, ['admin']);
        var s = findUser(p.id);
        if (!s || s.role !== 'student') fail('ไม่พบนักศึกษา');
        db.update('users', s.id, { qrVer: String(Number(s.qrVer || 0) + 1) });
        db.bump();
        return qrItem(findUser(s.id));
      },

      me: function (p) {
        var u = auth(p);
        var out = publicUser(u);
        if (MEMBER_ROLES.indexOf(u.role) >= 0) {
          var v = studentView(u, pointsMap(), countMap(), teacherNames());
          out.points = v.points; out.medal = v.medal; out.advisorName = v.advisorName;
        }
        return out;
      },

      changePassword: function (p) {
        var u = auth(p);
        if (u.passHash !== hashPassword(u.id, String(p.oldPassword || ''))) fail('รหัสผ่านเดิมไม่ถูกต้อง');
        if (String(p.newPassword || '').length < 4) fail('รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร');
        db.update('users', u.id, { passHash: hashPassword(u.id, p.newPassword) });
        return { done: true };
      },

      publicStats: function (p) {
        var y = yr(p);
        var allApproved = deeds().filter(function (d) { return d.status === 'approved' && inYear(d, y); });
        var approved = studentDeedsOnly(allApproved);
        var studs = students(y);
        var participants = {};
        approved.forEach(function (d) { participants[d.studentId] = 1; });
        var total = 0; approved.forEach(function (d) { total += Number(d.points || 0); });
        var top = studs.filter(function (s) { return s.points > 0; })
          .sort(function (a, b) { return b.points - a.points || b.count - a.count; }).slice(0, 5)
          .map(function (s) { return { id: s.id, name: s.name, dept: s.dept, level: s.level, points: s.points, count: s.count, medal: s.medal }; });
        var agg = aggregate(approved);
        // จัดอันดับแผนกวิชา: แต้มรวม / จำนวนครั้ง / ผู้เข้าร่วม / จำนวนเหรียญ (นับตามแผนกปัจจุบันของนักศึกษา)
        var ds = deptStats(approved, studs);
        var deptRank = ds.list;
        agg.dept = ds.obj;
        return {
          totals: { approved: approved.length, points: total, participants: Object.keys(participants).length, certs: certCounts(studs) },
          top: top,
          feed: approved.slice().sort(byNewest).slice(0, 6).map(function (d) {
            var f = feedItem(d); delete f.reviewNote; delete f.studentId; delete f.impact; delete f.learned; return f;
          }),
          deptRank: deptRank,
          dept: agg.dept, cat: agg.cat,
          staff: staffSummary(allApproved, y),
          year: y, years: yearsList()
        };
      },

      verify: function (p) {
        var code = str(p.code).toUpperCase().replace(/\s+/g, '');
        var parts = code.split('-');
        if (parts.length < 5 || parts[0] !== 'TLC') return { valid: false, code: code };
        var secret = env.secret();
        if (parts[1] === 'CERT') {
          var m = medalByKey(parts[2]), stu = null, cy = 0;
          if (m && parts.length >= 6 && /^\d{4}$/.test(parts[3])) {          // รูปแบบใหม่ (มีปีการศึกษา)
            cy = Number(parts[3]); stu = findUser(parts.slice(4, -1).join('-'));
            if (stu && certCode(secret, stu.id, m.key, cy).toUpperCase() !== code) stu = null;
          }
          if (!stu && m) {                                                // รูปแบบเดิม (ไม่มีปี)
            cy = 0; stu = findUser(parts.slice(3, -1).join('-'));
            if (stu && certCode(secret, stu.id, m.key).toUpperCase() !== code) stu = null;
          }
          if (!stu) return { valid: false, code: code };
          var pts = pointsMap(cy || 'all')[stu.id] || 0;
          return { valid: pts >= m.min, revoked: pts < m.min, type: 'cert', code: code, name: stu.name, dept: stu.dept,
                   level: stu.level, medal: m.key, points: pts, year: cy || '' };
        }
        if (parts[1] === 'PORT') {
          var ymd = parts[parts.length - 2], st2 = findUser(parts.slice(2, -2).join('-'));
          if (!st2 || portCode(secret, st2.id, ymd).toUpperCase() !== code) return { valid: false, code: code };
          var pts2 = pointsMap('all')[st2.id] || 0, md = medalOf(pointsMap()[st2.id] || 0);
          return { valid: true, type: 'port', code: code, name: st2.name, dept: st2.dept, level: st2.level,
                   points: pts2, medal: md ? md.key : '', count: countMap('all')[st2.id] || 0,
                   issued: ymd.slice(0, 4) + '-' + ymd.slice(4, 6) + '-' + ymd.slice(6, 8) };
        }
        return { valid: false, code: code };
      },

      myDeeds: function (p) {
        var u = auth(p, MEMBER_ROLES), y = yr(p);
        var list = deeds().filter(function (d) { return d.studentId === u.id && inYear(d, y); }).sort(byNewest).map(feedItem);
        var v = studentView(u, pointsMap(y), countMap(y), teacherNames());
        var mine = {}; mine[curYear()] = 1;
        deeds().forEach(function (d) { if (d.studentId === u.id) mine[deedYear(d)] = 1; });
        return { student: v, deeds: list, year: y, current: curYear(),
                 years: Object.keys(mine).map(Number).sort(function (a, b) { return b - a; }) };
      },

      submitDeed: function (p) {
        var u = auth(p, MEMBER_ROLES);
        var c = catById(p.category);
        if (!c || c.active === false) fail('กรุณาเลือกหมวดหมู่ความดี');
        if (!validDate(p.date)) fail('กรุณาระบุวันที่ทำความดี');
        var detail = str(p.detail, 2000);
        if (detail.length < 5) fail('กรุณาอธิบายรายละเอียดการทำความดี');
        var img = '';
        if (p.image && String(p.image).indexOf('data:image') === 0) img = env.saveImage(p.image, u.id + '_' + Date.now());
        var t = nowIso();
        if (p.editId) {
          var d = findDeed(p.editId);
          if (!d || d.studentId !== u.id) fail('ไม่พบรายการที่ต้องการแก้ไข');
          if (d.status === 'approved') fail('รายการนี้อนุมัติแล้ว ไม่สามารถแก้ไขได้');
          var patch = { date: p.date, category: c.id, points: c.points, detail: detail, impact: str(p.impact, 1000),
                        learned: str(p.learned, 1000), status: 'pending', updatedAt: t };
          if (img) patch.imageUrl = img;
          db.update('deeds', d.id, patch); db.bump();
          return { id: d.id };
        }
        var rec = {
          id: newId('D'), studentId: u.id, studentName: u.name, dept: u.dept, level: u.level, date: p.date,
          category: c.id, points: c.points, detail: detail, impact: str(p.impact, 1000), learned: str(p.learned, 1000),
          imageUrl: img, status: 'pending', recordedById: '', recordedByName: '', reviewNote: '', reviewedBy: '',
          createdAt: t, updatedAt: t, year: String(curYear())
        };
        db.insert('deeds', rec); db.bump();
        return { id: rec.id };
      },

      students: function (p) {
        var u = auth(p, STAFF_ROLES.concat(['admin']));
        var list = students(yr(p));
        if (p.mine) {
          var myKey = nameKey(u.name);   // รวมนักศึกษาในกลุ่มเรียนที่เป็นครูที่ปรึกษาร่วม
          list = list.filter(function (s) {
            var g = groupByCode(s.group);
            return s.advisorId === u.id || (g && g.advisors.some(function (n) { return nameKey(n) === myKey; }));
          });
        }
        return list.sort(function (a, b) { return b.points - a.points || String(a.id).localeCompare(String(b.id)); });
      },

      award: function (p) {
        var t = auth(p, STAFF_ROLES.concat(['admin']));
        var s = findUser(p.studentId);
        if (!s || s.role !== 'student') fail('ไม่พบนักศึกษา');
        var c = catById(p.category);
        if (!c || c.active === false) fail('กรุณาเลือกหมวดหมู่ความดี');
        var detail = str(p.detail, 2000);
        if (detail.length < 5) fail('กรุณากรอกพฤติกรรมที่พบเห็น');
        var date = validDate(p.date) ? p.date : new Date().toISOString().slice(0, 10);
        var before = pointsMap()[s.id] || 0;
        var img = '';
        if (p.image && String(p.image).indexOf('data:image') === 0) img = env.saveImage(p.image, s.id + '_' + Date.now());
        var now = nowIso(), ok = isApprover(t);
        // ผู้มีสิทธิ์อนุมัติบันทึก → อนุมัติทันที / ครูและบุคลากรอื่น → ส่งให้ผู้มีสิทธิ์อนุมัติตรวจสอบก่อน
        db.insert('deeds', {
          id: newId('D'), studentId: s.id, studentName: s.name, dept: s.dept, level: s.level, date: date,
          category: c.id, points: c.points, detail: detail, impact: str(p.impact, 1000), learned: '', imageUrl: img,
          status: ok ? 'approved' : 'pending', recordedById: t.id, recordedByName: t.name, reviewNote: '',
          reviewedBy: ok ? reviewerName(t) : '',
          createdAt: now, updatedAt: now, year: String(curYear())
        });
        db.bump();
        if (!ok) return { pending: true, before: before, after: before, medal: (medalOf(before) || {}).key || '', unlocked: '' };
        var after = before + c.points, mb = medalOf(before), ma = medalOf(after);
        return { before: before, after: after, medal: ma ? ma.key : '', unlocked: (ma && (!mb || mb.key !== ma.key)) ? ma.key : '' };
      },

      allDeeds: function (p) {
        auth(p, ['admin', 'approver']);
        var y = yr(p), rm = roleMap();
        return deeds().filter(function (d) { return inYear(d, y); }).sort(byNewest).map(function (d) {
          var f = feedItem(d); f.ownerRole = rm[d.studentId] || 'student'; return f;
        });
      },

      // อนุมัติ/ส่งกลับ: เฉพาะผู้มีสิทธิ์อนุมัติ 5 สิทธิ์ (หัวหน้างานกิจกรรม, หัวหน้างาน อวท., รองฯ ฝ่ายกิจการนักเรียนนักศึกษา, ผู้อำนวยการ, ผู้ดูแลระบบ)
      review: function (p) {
        var a = auth(p, ['admin', 'approver']);
        var d = findDeed(p.id);
        if (!d) fail('ไม่พบรายการ');
        if (String(d.studentId).toLowerCase() === String(a.id).toLowerCase()) fail('ไม่สามารถอนุมัติรายงานความดีของตนเองได้ — ให้ผู้มีสิทธิ์อนุมัติท่านอื่นตรวจสอบ');
        if (['approved', 'returned', 'pending'].indexOf(p.status) < 0) fail('สถานะไม่ถูกต้อง');
        if (p.status === 'returned' && str(p.note).length < 2) fail('กรุณาระบุเหตุผลที่ส่งกลับแก้ไข');
        var dy = deedYear(d), before = pointsMap(dy)[d.studentId] || 0;
        db.update('deeds', d.id, { status: p.status, reviewNote: str(p.note, 500), reviewedBy: reviewerName(a), updatedAt: nowIso(), year: String(dy) });
        db.bump();
        var after = pointsMap(dy)[d.studentId] || 0, mb = medalOf(before), ma = medalOf(after);
        return { unlocked: (ma && (!mb || mb.key !== ma.key) && after > before) ? ma.key : '', studentName: d.studentName };
      },

      adminStats: function (p) {
        auth(p, ['admin', 'approver']);
        var y = yr(p);
        var every = deeds().filter(function (d) { return inYear(d, y); });
        var all = studentDeedsOnly(every), approved = all.filter(function (d) { return d.status === 'approved'; });
        var staff = staffSummary(every.filter(function (d) { return d.status === 'approved'; }), y);
        staff.pending = every.filter(function (d) { return d.status === 'pending'; }).length - all.filter(function (d) { return d.status === 'pending'; }).length;
        var studs = students(y), part = {};
        approved.forEach(function (d) { part[d.studentId] = 1; });
        var agg = aggregate(approved), ds = deptStats(approved, studs);
        return {
          deptRank: ds.list,
          kpi: {
            total: all.length, approved: approved.length,
            pending: all.filter(function (d) { return d.status === 'pending'; }).length,
            returned: all.filter(function (d) { return d.status === 'returned'; }).length,
            participants: Object.keys(part).length, students: studs.length, certs: certCounts(studs)
          },
          dept: ds.obj, cat: agg.cat, staff: staff, year: y, years: yearsList()
        };
      },

      users: function (p) {
        auth(p, ['admin']);
        return users().map(publicUser);
      },

      saveUser: function (p) {
        auth(p, ['admin']);
        var id = str(p.id, 20);
        if (!validId(id)) fail('รหัสผู้ใช้ต้องเป็นตัวเลข/อักษรอังกฤษ 2–20 ตัว');
        if (!ROLES[p.role]) fail('กรุณาเลือกบทบาท');
        var ex = findUser(id);
        var data = { name: str(p.name, 120), role: p.role, dept: str(p.dept, 80), level: str(p.level, 20),
                     advisorId: str(p.advisorId, 20), active: p.active === false || p.active === '0' ? '0' : '1' };
        if (!data.name) fail('กรุณากรอกชื่อ');
        var sg = p.role === 'student' ? groupByCode(p.group) : null;
        if (p.role === 'student' && str(p.group) && !sg) fail('ไม่พบกลุ่มเรียนที่เลือก');
        data.group = sg ? sg.code : '';
        if (sg && !data.advisorId) data.advisorId = groupAdvisor(sg, '');
        // ตำแหน่งที่มีสิทธิ์อนุมัติ: ตำแหน่งละ 1 คน — ถ้ามีผู้ถือตำแหน่งเดิมอยู่ จะโอนสิทธิ์มาที่บัญชีนี้
        var pos = str(p.position);
        if (ex && p.isNew) fail('รหัสผู้ใช้นี้มีอยู่แล้ว');
        if (!ex && !p.password) fail('กรุณากำหนดรหัสผ่าน');
        if (p.password && String(p.password).length < 4) fail('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
        if (pos && !POSITIONS[pos]) fail('ตำแหน่งไม่ถูกต้อง');
        if (pos && STAFF_ROLES.indexOf(p.role) < 0 && p.role !== 'admin') fail('กำหนดตำแหน่งผู้อนุมัติได้เฉพาะครู ผู้บริหาร หรือบุคลากร');
        data.position = pos;
        var moved = '';
        if (pos) users().forEach(function (o) {
          if (o.position === pos && String(o.id).toLowerCase() !== id.toLowerCase()) { db.update('users', o.id, { position: '' }); moved = o.name; }
        });
        if (p.password) {
          if (String(p.password).length < 4) fail('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
          data.passHash = hashPassword(ex ? ex.id : id, p.password);
        }
        if (ex) {
          if (p.isNew) fail('รหัสผู้ใช้นี้มีอยู่แล้ว');
          db.update('users', ex.id, data);
        } else {
          if (!data.passHash) fail('กรุณากำหนดรหัสผ่าน');
          data.id = id; data.createdAt = nowIso(); data.qrVer = '0';
          db.insert('users', data);
        }
        db.bump();
        return { done: true, moved: moved };
      },

      // ปรับครูที่ปรึกษาของนักศึกษาทุกคนให้ตรงกับกลุ่มเรียน (ตาราง GROUPS)
      // dryRun = true → แสดงผลอย่างเดียว ไม่บันทึก · createTeachers = true → สร้างบัญชีครูที่ยังไม่มีในระบบ (รหัสผ่าน = รหัสครู)
      syncGroups: function (p) {
        auth(p, ['admin']);
        var dry = p.dryRun === true || p.dryRun === 'true', idx = teacherIndex(), now = nowIso();
        // ครูที่ปรึกษาในตารางที่ยังไม่มีบัญชีในระบบ
        var missing = {}, missList = [];
        GROUPS.forEach(function (g) {
          g.advisors.forEach(function (n) {
            var k = nameKey(n);
            if (!k || idx[k]) return;
            if (!missing[k]) { missing[k] = { name: n, dept: canonDept(g.dept), groups: [] }; missList.push(missing[k]); }
            missing[k].groups.push(g.name);
          });
        });
        var created = [];
        if (p.createTeachers && missList.length) {
          var used = {}, nextNo = 1;
          users().forEach(function (u) { used[String(u.id).toLowerCase()] = 1; });
          var inserts = [];
          missList.forEach(function (m) {
            while (used[('T' + ('00' + nextNo).slice(-3)).toLowerCase()]) nextNo++;
            var tid = 'T' + ('00' + nextNo).slice(-3);
            used[tid.toLowerCase()] = 1;
            idx[nameKey(m.name)] = tid;
            created.push({ id: tid, name: m.name, dept: m.dept, groups: m.groups });
            inserts.push({ id: tid, name: m.name, role: 'teacher', dept: DEPTS.indexOf(m.dept) >= 0 ? m.dept : '', level: '', advisorId: '',
              passHash: hashPassword(tid, tid), active: '1', createdAt: now, qrVer: '0', group: '' });
          });
          if (!dry) bulk('users', inserts, {});
        }
        var names = teacherNames();
        created.forEach(function (t) { names[t.id] = t.name; });
        var patches = {}, changes = [], unresolved = [], same = 0;
        users().forEach(function (u) {
          if (u.role !== 'student' || !isActive(u)) return;
          var r = guessGroup(u, idx), g = r.group;
          var adv = g ? groupAdvisor(g, u.advisorId, idx) : r.advisorId;
          var patch = {};
          if (g && u.group !== g.code) patch.group = g.code;
          if (adv && adv !== u.advisorId) patch.advisorId = adv;
          if (!g && !adv) {
            unresolved.push({ id: u.id, name: u.name, dept: u.dept, level: u.level, advisor: names[u.advisorId] || '',
              reason: r.candidates && r.candidates.length ? 'มีหลายกลุ่มเรียน: ' + r.candidates.map(function (x) { return x.name; }).join(', ') : 'ไม่พบกลุ่มเรียนที่ตรงกับแผนก/ระดับชั้น' });
            return;
          }
          if (!Object.keys(patch).length) { same++; return; }
          patches[u.id] = patch;
          changes.push({ id: u.id, name: u.name, dept: u.dept, level: u.level, group: g ? g.name : '',
            from: names[u.advisorId] || '', to: names[adv] || '', advisorChanged: !!patch.advisorId });
        });
        if (!dry && Object.keys(patches).length) bulk('users', [], patches);
        if (!dry && (created.length || Object.keys(patches).length)) db.bump();
        var noAdv = GROUPS.filter(function (g) { return !groupAdvisorIds(g, idx).length; }).map(function (g) { return g.name; });
        return {
          dryRun: dry, groups: GROUPS.length, same: same,
          changeCount: changes.length, advisorChanges: changes.filter(function (c) { return c.advisorChanged; }).length,
          changes: changes.slice(0, 500), unresolvedCount: unresolved.length, unresolved: unresolved.slice(0, 500),
          missingTeachers: p.createTeachers ? [] : missList, created: created, groupsWithoutAdvisor: noAdv
        };
      },

      // นำเข้ารายชื่อนักเรียน/ครู ทีละหลายคน  rows: [{id,name,dept,level,advisor,password}]
      importUsers: function (p) {
        auth(p, ['admin']);
        var role = p.role === 'teacher' ? 'teacher' : 'student';
        var rows = p.rows || [];
        if (rows.length > 1000) fail('นำเข้าได้ครั้งละไม่เกิน 1,000 รายการ');
        var inserts = [], patches = {}, errors = [], added = 0, updated = 0, newDepts = [], seen = {}, now = nowIso(), tidx = teacherIndex();
        rows.forEach(function (r, i) {
          var id = str(r.id, 20), name = str(r.name, 120), dept = str(r.dept, 80), level = str(r.level, 20);
          var line = (r.line || i + 1);
          var grp = role === 'student' ? groupByCode(r.group) : null;
          if (role === 'student' && str(r.group) && !grp) return errors.push({ line: line, msg: 'ไม่พบกลุ่มเรียน "' + r.group + '"' });
          if (grp) { if (!level) level = grp.level; if (!dept) dept = canonDept(grp.dept); }
          if (!validId(id)) return errors.push({ line: line, msg: 'รหัส "' + id + '" ไม่ถูกต้อง' });
          if (seen[id.toLowerCase()]) return errors.push({ line: line, msg: 'รหัส ' + id + ' ซ้ำในไฟล์' });
          seen[id.toLowerCase()] = 1;
          if (name.length < 2) return errors.push({ line: line, msg: 'ไม่มีชื่อ-สกุล' });
          if (level && LEVELS.indexOf(level) < 0) return errors.push({ line: line, msg: 'ระดับชั้น "' + level + '" ไม่ถูกต้อง (ใช้ ปวช.1–ปวส.2)' });
          if (role === 'student' && !level) return errors.push({ line: line, msg: 'ไม่ได้ระบุระดับชั้น' });
          var adv = resolveAdvisor(r.advisor);
          if (adv === null) return errors.push({ line: line, msg: 'ไม่พบครูที่ปรึกษา "' + r.advisor + '"' });
          if (grp && !adv) adv = groupAdvisor(grp, '', tidx);
          if (dept && DEPTS.indexOf(dept) < 0 && newDepts.indexOf(dept) < 0) newDepts.push(dept);
          var ex = findUser(id);
          if (ex) {
            if (ex.role !== role) return errors.push({ line: line, msg: 'รหัส ' + id + ' เป็นบัญชีบทบาทอื่นอยู่แล้ว' });
            var patch = { name: name, dept: dept || ex.dept, level: level || ex.level, advisorId: adv || ex.advisorId, active: '1' };
            if (grp) patch.group = grp.code;
            if (r.password) patch.passHash = hashPassword(ex.id, r.password);
            patches[ex.id] = patch; updated++;
          } else {
            inserts.push({ id: id, name: name, role: role, dept: dept, level: role === 'student' ? level : '', advisorId: role === 'student' ? (adv || '') : '',
              group: grp ? grp.code : '', passHash: hashPassword(id, str(r.password) || id), active: '1', createdAt: now, qrVer: '0' });
            added++;
          }
        });
        if (newDepts.length) setSetting('depts', DEPTS.concat(newDepts));
        if (inserts.length || Object.keys(patches).length) bulk('users', inserts, patches);
        db.bump();
        loadSettings();
        return { added: added, updated: updated, errors: errors, newDepts: newDepts };
      },

      // นำเข้าความดีหลายรายการจาก Excel/CSV — จับคู่นักศึกษาด้วยรหัส หรือชื่อ-สกุล (ตัดคำนำหน้า)
      // dryRun = true → ตรวจสอบอย่างเดียว ไม่บันทึก (ใช้แสดงตัวอย่างก่อนยืนยัน)
      importDeeds: function (p) {
        var a = auth(p, ['admin']);
        var rows = p.rows || [];
        if (rows.length > 500) fail('นำเข้าได้ครั้งละไม่เกิน 500 รายการ');
        var defCat = catById(p.category);
        var norm = function (n) {
          return str(n).replace(/^(นางสาว|นาง|นาย|น\.ส\.|ด\.ช\.|ด\.ญ\.|เด็กชาย|เด็กหญิง|คุณครู|ครู)\s*/, '').replace(/\s+/g, ' ').toLowerCase();
        };
        var byName = {};
        users().forEach(function (u) {
          if (u.role !== 'student' || !isActive(u)) return;
          var k = norm(u.name); (byName[k] = byName[k] || []).push(u);
        });
        var findCat = function (v) {
          v = str(v); if (!v) return defCat;
          var c = catById(v); if (c) return c;
          for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].name === v || CATEGORIES[i].short === v) return CATEGORIES[i];
          return null;
        };
        var seen = {};
        deeds().forEach(function (d) { seen[d.studentId + '|' + d.date + '|' + str(d.detail)] = d; });
        var ok = [], errors = [], skipped = [], attach = [], inserts = [], now = nowIso();
        // รูปประกอบ: r.image = data URL (ตอนบันทึก) / r.hasImage = true (ตอนตรวจสอบ ไม่ต้องส่งรูปจริง)
        var imgOf = function (r, s) {
          if (p.dryRun || !r.image || String(r.image).indexOf('data:image') !== 0) return '';
          return env.saveImage(r.image, s.id + '_' + Date.now());
        };
        rows.forEach(function (r, i) {
          var line = r.line || i + 1, s = null, sid = str(r.studentId, 20), name = str(r.name, 120);
          if (sid) {
            s = findUser(sid);
            if (!s || s.role !== 'student') return errors.push({ line: line, name: name || sid, msg: 'ไม่พบรหัสนักศึกษา ' + sid });
          } else {
            var list = byName[norm(name)] || [];
            if (!list.length) return errors.push({ line: line, name: name, msg: 'ไม่พบบัญชีนักศึกษาชื่อนี้ในระบบ' });
            if (list.length > 1) return errors.push({ line: line, name: name, msg: 'พบชื่อซ้ำ ' + list.length + ' คน — กรุณาใส่รหัสนักศึกษา' });
            s = list[0];
          }
          var date = str(r.date);
          if (!validDate(date)) return errors.push({ line: line, name: s.name, msg: 'วันที่ไม่ถูกต้อง' });
          var c = findCat(r.category);
          if (!c || c.active === false) return errors.push({ line: line, name: s.name, msg: 'ไม่พบหมวดความดี "' + str(r.category) + '"' });
          var detail = str(r.detail, 2000);
          if (detail.length < 3) return errors.push({ line: line, name: s.name, msg: 'ไม่มีรายละเอียดความดี' });
          var key = s.id + '|' + date + '|' + detail, ex = seen[key], wantImg = !!(r.image || r.hasImage);
          if (ex) {
            // มีรายการแล้ว: ไม่เพิ่มซ้ำ แต่ถ้ายังไม่มีรูปและไฟล์แนบรูปมา → แนบรูปให้รายการเดิม
            if (ex.id && wantImg && !ex.imageUrl) {
              var url = imgOf(r, s);
              if (url) { db.update('deeds', ex.id, { imageUrl: url, updatedAt: now }); ex.imageUrl = url; }
              return attach.push({ line: line, name: s.name, msg: 'มีรายการแล้ว — แนบรูปประกอบให้' });
            }
            return skipped.push({ line: line, name: s.name, msg: !ex.id ? 'ซ้ำกับแถวก่อนหน้าในไฟล์' : ex.imageUrl ? 'มีรายการนี้และรูปประกอบในระบบแล้ว' : 'มีรายการนี้ในระบบแล้ว (วันที่และรายละเอียดเดียวกัน)' });
          }
          seen[key] = { imageUrl: wantImg ? 'pending' : '' };
          ok.push({ line: line, studentId: s.id, name: s.name, dept: s.dept, level: s.level, date: date, category: c.short, points: c.points, detail: detail, image: wantImg });
          inserts.push({
            id: newId('D'), studentId: s.id, studentName: s.name, dept: s.dept, level: s.level, date: date,
            category: c.id, points: c.points, detail: detail, impact: str(r.impact, 1000), learned: '', imageUrl: imgOf(r, s),
            status: 'approved', recordedById: a.id, recordedByName: a.name, reviewNote: 'นำเข้าจากไฟล์', reviewedBy: a.name,
            createdAt: now, updatedAt: now, year: String(academicYear(date))
          });
        });
        if (!p.dryRun && inserts.length) bulk('deeds', inserts, {});
        if (!p.dryRun && (inserts.length || attach.length)) db.bump();
        return { ok: ok, errors: errors, skipped: skipped, attach: attach, saved: p.dryRun ? 0 : inserts.length, attached: p.dryRun ? 0 : attach.length };
      },

      studentReport: function (p) {
        var u = auth(p);
        // เจ้าของข้อมูลดูของตนเองได้ · ครู/บุคลากร/ผู้ดูแลดูของนักศึกษาได้ · ผู้มีสิทธิ์อนุมัติดูของบุคลากรได้
        var sid = u.role === 'student' || !str(p.studentId) ? u.id : str(p.studentId);
        var s = findUser(sid);
        if (!s || MEMBER_ROLES.indexOf(s.role) < 0) fail('ไม่พบข้อมูลผู้สะสมแต้ม');
        if (s.id !== u.id && s.role !== 'student' && !isApprover(u)) fail('คุณไม่มีสิทธิ์ดูข้อมูลนี้');
        var y = yr(p);
        var v = studentView(s, pointsMap(y), countMap(y), teacherNames());
        var secret = env.secret(), ymd = ymdNow();
        return {
          student: v, year: y,
          deeds: deeds().filter(function (d) { return d.studentId === s.id && d.status === 'approved' && inYear(d, y); })
            .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).map(feedItem),
          certs: y === 'all' ? [] : unlockedMedals(v.points).map(function (m) { return { medal: m.key, code: certCode(secret, s.id, m.key, y) }; }),
          portfolioCode: portCode(secret, s.id, ymd),
          portfolio: portfolioOf(s)
        };
      },

      // นักศึกษาออกแบบธีม E-Portfolio ของตนเอง
      savePortfolio: function (p) {
        var u = auth(p, MEMBER_ROLES);
        var t = p.theme || {}, old = portfolioOf(u);
        var out = {
          layout: PF_LAYOUTS.indexOf(t.layout) >= 0 ? t.layout : 'classic',
          color: /^#[0-9a-fA-F]{6}$/.test(str(t.color)) ? str(t.color) : '#8B1E24',
          accent: /^#[0-9a-fA-F]{6}$/.test(str(t.accent)) ? str(t.accent) : '#D99B26',
          font: t.font === 'sarabun' ? 'sarabun' : 'kanit',
          title: str(t.title, 80),
          about: str(t.about, 400),
          goal: str(t.goal, 160),
          showChart: t.showChart !== false, showSign: t.showSign !== false, showPhoto: t.showPhoto !== false,
          photo: old.photo || ''
        };
        if (t.photo === '') out.photo = '';
        else if (t.photo && String(t.photo).indexOf('data:image') === 0) {
          if (String(t.photo).length > 700000) fail('รูปภาพมีขนาดใหญ่เกินไป');
          out.photo = env.saveImage(t.photo, 'profile_' + u.id + '_' + Date.now());
        }
        db.update('users', u.id, { portfolio: JSON.stringify(out) });
        return out;
      }
    };

    var PF_LAYOUTS = ['classic', 'modern', 'timeline', 'minimal'];
    function portfolioOf(u) { try { return JSON.parse(u.portfolio || '{}') || {}; } catch (e) { return {}; } }

    var WRITES = ['register', 'changePassword', 'submitDeed', 'award', 'review', 'saveUser', 'saveSettings', 'importUsers', 'importDeeds', 'syncGroups', 'resetQr', 'savePortfolio'];

    function handle(p) {
      p = p || {};
      var fn = H[p.action];
      if (!fn) return { ok: false, error: 'ไม่รู้จักคำสั่ง: ' + p.action };
      try {
        loadSettings();
        var data = fn(p);
        return { ok: true, data: data, version: db.version() };
      } catch (e) {
        return { ok: false, error: e.isApi ? e.message : 'เกิดข้อผิดพลาดของระบบ: ' + (e && e.message) };
      }
    }
    return { handle: handle, isWrite: function (a) { return WRITES.indexOf(a) >= 0; } };
  }

  var API_EXPORT = {
    COLLEGE: BRAND.college, APP_NAME: BRAND.appName, APP_SLOGAN: BRAND.slogan, BRAND: BRAND, THEME: THEME, YEAR: YEAR,
    CATEGORIES: CATEGORIES, CAT_ICONS: CAT_ICONS, activeCats: activeCats, academicYear: academicYear, DEPTS: DEPTS,
    LEVELS: LEVELS, GROUPS: GROUPS, groupByCode: groupByCode, nameKey: nameKey, MEDALS: MEDALS, ROLES: ROLES, POSITIONS: POSITIONS, MEMBER_ROLES: MEMBER_ROLES, STAFF_ROLES: STAFF_ROLES, isApprover: isApprover, STATUS: STATUS, SCHEMA: SCHEMA, TEMPLATES: TEMPLATES,
    DEFAULT_CERT: DEFAULT_CERT, DEFAULT_THEME: DEFAULT_THEME, DEFAULT_BRAND: DEFAULT_BRAND,
    sha256: sha256, hashPassword: hashPassword, catById: catById, medalByKey: medalByKey,
    medalOf: medalOf, nextMedal: nextMedal, unlockedMedals: unlockedMedals, applySettings: applySettings,
    certSettings: certSettings, createApi: createApi, newId: newId
  };
  return API_EXPORT;
})();



/* =====================================================================
 * ส่วนเชื่อมต่อ Google Sheets / Google Drive (Google Apps Script)
 * วิธีติดตั้ง: ดู README.md หัวข้อ "เชื่อมต่อ Google Sheets"
 * ===================================================================== */

var SHEET_NAMES = { users: 'Users', deeds: 'Deeds', settings: 'Settings' };

function props_() { return PropertiesService.getScriptProperties(); }

function ss_() {
  var id = props_().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_(table) {
  var ss = ss_();
  var sh = ss.getSheetByName(SHEET_NAMES[table]);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAMES[table]);
    var cols = TLD.SCHEMA[table];
    sh.getRange('A:Z').setNumberFormat('@');               // เก็บทุกค่าเป็นข้อความ (กันเลขศูนย์นำหน้าหาย)
    sh.getRange(1, 1, 1, cols.length).setValues([cols])
      .setFontWeight('bold').setBackground('#14244B').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  } else if (!sheet_.checked[table]) {
    var colsNow = TLD.SCHEMA[table];                        // เพิ่มคอลัมน์ใหม่อัตโนมัติเมื่อระบบอัปเดต
    if (sh.getLastColumn() < colsNow.length) {
      sh.getRange(1, 1, 1, colsNow.length).setValues([colsNow])
        .setFontWeight('bold').setBackground('#14244B').setFontColor('#FFFFFF');
      sh.getRange('A:Z').setNumberFormat('@');
    }
  }
  sheet_.checked[table] = true;
  return sh;
}
sheet_.checked = {};

/* ---------- ฐานข้อมูลบน Google Sheets ---------- */
function SheetDB() { this.cache = {}; }
SheetDB.prototype.rows = function (table) {
  if (this.cache[table]) return this.cache[table];
  var sh = sheet_(table), cols = TLD.SCHEMA[table];
  var last = sh.getLastRow();
  var values = last > 1 ? sh.getRange(2, 1, last - 1, cols.length).getDisplayValues() : [];
  var out = [];
  for (var r = 0; r < values.length; r++) {
    if (!values[r][0]) continue;
    var o = { _row: r + 2 };
    for (var c = 0; c < cols.length; c++) o[cols[c]] = values[r][c];
    out.push(o);
  }
  this.cache[table] = out;
  return out;
};
// ค้นหาแถวเดียวด้วยรหัส (คอลัมน์ A) โดยไม่ต้องอ่านทั้งชีต — ใช้ตอนเข้าสู่ระบบ/สแกน QR ให้เร็วขึ้น
SheetDB.prototype.findById = function (table, id) {
  if (this.cache[table]) return undefined; // มีข้อมูลทั้งชีตในหน่วยความจำแล้ว → ใช้วิธีเดิม
  var sh = sheet_(table), cols = TLD.SCHEMA[table], last = sh.getLastRow();
  if (last < 2 || !id) return null;
  var cell = sh.getRange(2, 1, last - 1, 1).createTextFinder(String(id)).matchEntireCell(true).matchCase(false).findNext();
  if (!cell) return null;
  var r = cell.getRow(), v = sh.getRange(r, 1, 1, cols.length).getDisplayValues()[0], o = { _row: r };
  for (var c = 0; c < cols.length; c++) o[cols[c]] = v[c];
  return o;
};
SheetDB.prototype.insert = function (table, obj) {
  var sh = sheet_(table), cols = TLD.SCHEMA[table];
  var row = cols.map(function (c) { return obj[c] === undefined || obj[c] === null ? '' : String(obj[c]); });
  var at = sh.getLastRow() + 1;
  sh.getRange(at, 1, 1, cols.length).setNumberFormat('@').setValues([row]);
  if (this.cache[table]) { obj._row = at; this.cache[table].push(obj); }
};
SheetDB.prototype.update = function (table, id, patch) {
  var list = this.rows(table), cols = TLD.SCHEMA[table];
  for (var i = 0; i < list.length; i++) {
    if (String(list[i].id) === String(id)) {
      for (var k in patch) list[i][k] = patch[k];
      var row = cols.map(function (c) { return list[i][c] === undefined || list[i][c] === null ? '' : String(list[i][c]); });
      sheet_(table).getRange(list[i]._row, 1, 1, cols.length).setValues([row]);
      return;
    }
  }
};
// เขียนหลายแถวพร้อมกัน (ใช้ตอนนำเข้ารายชื่อ) — เร็วกว่าการเขียนทีละแถวมาก
SheetDB.prototype.bulk = function (table, inserts, patches) {
  var list = this.rows(table), cols = TLD.SCHEMA[table], sh = sheet_(table);
  list.forEach(function (o) { var p = patches[o.id]; if (p) for (var k in p) o[k] = p[k]; });
  var start = list.length ? list[list.length - 1]._row + 1 : 2;
  inserts.forEach(function (o, i) { o._row = start + i; list.push(o); });
  var toRow = function (o) { return cols.map(function (c) { return o[c] === undefined || o[c] === null ? '' : String(o[c]); }); };
  var changed = list.filter(function (o) { return patches[o.id]; });
  changed.forEach(function (o) { sh.getRange(o._row, 1, 1, cols.length).setValues([toRow(o)]); });
  if (inserts.length) sh.getRange(start, 1, inserts.length, cols.length).setNumberFormat('@').setValues(inserts.map(toRow));
};
SheetDB.prototype.version = function () { return props_().getProperty('VERSION') || '0'; };
SheetDB.prototype.bump = function () { props_().setProperty('VERSION', String(Date.now())); };

function secret_() {
  var s = props_().getProperty('SECRET');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); props_().setProperty('SECRET', s); }
  return s;
}

function folder_() {
  var id = props_().getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder('คนดีศรีท่าหลวง - รูปหลักฐาน');
  props_().setProperty('FOLDER_ID', f.getId());
  return f;
}

function saveImage_(dataUrl, name) {
  var m = String(dataUrl).match(/^data:(image\/[a-z+]+);base64,(.+)$/);
  if (!m) return '';
  var blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], name + (m[1] === 'image/png' ? '.png' : '.jpg'));
  var file = folder_().createFile(blob);
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return 'https://lh3.googleusercontent.com/d/' + file.getId();
}

function api_() {
  return TLD.createApi(new SheetDB(), { secret: secret_, saveImage: saveImage_ });
}

function respond_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ติดตั้งอัตโนมัติเมื่อมีการเรียกใช้ครั้งแรก (กรณีไม่ได้กด Run setup เอง)
function ensureReady_() {
  if (props_().getProperty('READY')) return;
  setup();
}

function run_(payload) {
  ensureReady_();
  var api = api_();
  if (api.isWrite(payload.action)) {
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(25000)) return { ok: false, error: 'ระบบมีผู้ใช้งานพร้อมกันจำนวนมาก กรุณาลองใหม่อีกครั้ง' };
    try { return api.handle(payload); } finally { lock.releaseLock(); }
  }
  return api.handle(payload);
}

/* ---------- Web App endpoints ---------- */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action) return respond_(run_(p));
  ensureReady_();
  return respond_({ ok: true, data: { app: TLD.APP_NAME, status: 'API พร้อมใช้งาน', version: props_().getProperty('VERSION') } });
}

function doPost(e) {
  var payload = {};
  try { payload = JSON.parse(e.postData.contents); } catch (err) { return respond_({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }); }
  return respond_(run_(payload));
}

/* ---------- ติดตั้งครั้งแรก: เลือกฟังก์ชัน setup แล้วกด Run ---------- */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) props_().setProperty('SHEET_ID', ss.getId());
  sheet_('users'); sheet_('deeds'); sheet_('settings');
  secret_(); folder_();
  var db = new SheetDB();
  var hasAdmin = db.rows('users').some(function (u) { return u.role === 'admin'; });
  if (!hasAdmin) {
    db.insert('users', { id: 'admin', name: 'ผู้ดูแลระบบ', role: 'admin', dept: '', level: '', advisorId: '',
      passHash: TLD.hashPassword('admin', 'admin1234'), active: '1', createdAt: new Date().toISOString(), qrVer: '0' });
  }
  var first = ss && ss.getSheetByName('Sheet1') || ss && ss.getSheetByName('ชีต1');
  if (first && ss.getSheets().length > 1 && first.getLastRow() === 0) ss.deleteSheet(first);
  db.bump();
  props_().setProperty('READY', '1');
  Logger.log('ติดตั้งเรียบร้อย ✔  ผู้ดูแลระบบ: admin / admin1234 (กรุณาเปลี่ยนรหัสผ่านหลังเข้าสู่ระบบ)');
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('คนดีศรีท่าหลวง')
    .addItem('ติดตั้ง/ตรวจสอบระบบ (setup)', 'setup')
    .addToUi();
}
