# AI Workspace v1 — คู่มือสำหรับผู้สร้างและ AI

เปิด Studio → เลือกแท็บเรื่อง → AI Workspace. เครื่องมือนี้ทำงานในเบราว์เซอร์ ไม่เรียกโมเดล AI หรือใช้ API key. ข้อมูล Context มีข้อมูลลับผู้สร้าง ให้ส่งเฉพาะ AI/ผู้ร่วมงานที่ได้รับอนุญาต.

## Workflow
1. เลือกเชปเตอร์ → คัดลอก Context (JSON) หรือดาวน์โหลด. Context มี ID จริง, ตัวแปร, กลไก, ตัวละคร, หลักฐาน, เส้นที่เกี่ยวข้องและปลายทางภายนอก; ตัดสื่อ.
2. ใช้ baseRevision, workspace, scope จาก Context ทุกครั้ง. ส่ง Patch schema goodman-ai-patch-v1 พร้อม operations. รองรับ add_node, update_node, add_choice, update_choice, set_route, append_cutscene, update_cutscene. ตัวอย่างครบในหน้า AI Patch. ไม่รองรับลบหรือเขียนทับไฟล์รูป.
3. ตรวจสอบก่อนใช้ → อ่านรายการก่อน/หลังและผล audit/จำลอง → ยืนยัน. ถ้าต้นฉบับเปลี่ยน ให้สร้าง Context ใหม่. Patch เก็บในเครื่องผ่าน History เดิม; บันทึก Cloud ด้วยระบบเดิมที่ตรวจ Revision ฝั่งเซิร์ฟเวอร์. ไม่ publish อัตโนมัติ.
4. ตรวจ Logic Inspector และจำลองผู้เล่น 5 บุคลิก. ตัวตรวจใช้เครื่องยนต์จริงแบบจำกัดสถานะ; หาก complete=false ยังไม่ใช่การพิสูจน์ครบ. ดู scopedStates, unvisitedScope และ remaining ด้วย.
5. คัมภีร์เก็บที่ graph.aiWorkspace (ไม่อยู่ใน play) จึงไม่ถูก projection ตอน publish. ระบุ facts/timeline/rules จากข้อมูลยืนยันเท่านั้น. repeatableNodes อนุญาต hub ที่ตั้งใจวน. knowledgeRequirements ระบุ {node,person,fact} ซึ่งต้องตรงกับ profileUnlocks ของตัวละคร. ไม่ใช่ระบบเข้าใจภาษาธรรมชาติหรือการอนุมานตัวคนร้าย.
6. Dependency Map ค้นตาม ID ข้ามทุกแท็บและฐานข้อมูล ไม่รับประกันอ้างอิงที่ซ่อนอยู่ในข้อความภาษาธรรมชาติ.

## สำหรับ AI ที่ใช้ connector โดยตรง
อ่าน revision ล่าสุดของ studio_projects และ studio_published ก่อนแก้ทุกครั้ง. ตรวจ active workspace จาก payload->>'lastDesign' แล้วเลือก graph ใน payload->'workspaces' ด้วย id; อย่าสมมติ index เมื่อมีหลายแท็บ. อ่านเฉพาะ node/edge/variable ที่ต้องใช้ด้วย SQL SELECT; ใช้ jsonb_build_object ตัด sceneImage, sceneVideo, portrait และข้อมูลสื่อใน cutscenes. อ่าน graph->'aiWorkspace' แยกจาก play. ห้ามนำคัมภีร์ผู้สร้างไปไว้ใน play หรือเซฟเผยแพร่. อย่าพิมพ์ความลับลง GitHub public.

เมื่อแก้ข้อมูล Cloud โดย connector ให้ guard project_id + revision + snapshot เดิม, เก็บ revision history, ตรวจ readback, ไม่ publish เว้นแต่ผู้ใช้สั่ง. ใช้เครื่องยนต์ studio-flow.js รุ่นล่าสุดในการตรวจเงื่อนไขและพลังงาน. Context ใน UI เป็น fingerprint ของข้อมูลในเครื่องและ cloud revision ที่เชื่อมอยู่ ไม่ใช่ตัวเลข revision ของ Supabase เพียงอย่างเดียว.

## ขอบเขต v1
ผล Playtest เป็น heuristic จากผลต่อคะแนน ไม่ใช่ AI สวมบทบาทจริง. ตรวจความรู้เฉพาะที่ประกาศไว้. ผลตรวจที่จำกัดจำนวนไม่ควรเรียกว่า "ครบทุกเส้นทาง". Story Bible เริ่มว่าง ไม่สมมติความจริงที่ผู้สร้างยังไม่ได้อนุมัติ.
