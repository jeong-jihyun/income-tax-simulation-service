"use client";
import Link from "next/link";
import { useProfile } from "../../lib/store";
import { personal } from "../../lib/engine.mjs";
import { taxCase } from "../../lib/taxCase.mjs";
import Money from "./Money";
import { Toggle, Section, NumberField } from "./Bits";
import LiveSummary from "./LiveSummary";

const REL = { spouse: "배우자", child: "자녀·손자녀", parent: "부모·조부모", sibling: "형제자매" };

export default function DeductionForm() {
  const [p, set, sim] = useProfile();
  const Y = taxCase(sim).year;
  const hasWage = p.wage.has && p.wage.gross > 0;
  const per = personal(p, 0);
  const fam = p.family;
  const setFam = (i, v) => set("family", fam.map((m, j) => (j === i ? { ...m, ...v } : m)));
  const kids = p.special.eduKids || [];
  return (<>
    <div className="info">모두 <b>선택 항목</b>이에요. 건너뛰어도 기본 공제(본인 150만 원·표준세액공제)로 계산해요. 넣을수록 실제 신고와 가까워져요.</div>
    <Section title="본인·가족 (인적공제)" badge={`기본공제 ${per.count}명`}>
      <Toggle label="여성이에요" checked={p.me.female} onChange={(v) => set("me", { female: v })} />
      <Toggle label="배우자가 있어요" checked={p.me.married} onChange={(v) => set("me", { married: v })} hint="소득 요건이 맞으면 아래에 배우자도 추가" />
      <Toggle label="배우자 없이 자녀를 키워요(한부모)" checked={p.me.single} onChange={(v) => set("me", { single: v })} />
      <Toggle label="본인이 장애인이에요" checked={p.me.disabled} onChange={(v) => set("me", { disabled: v })} />
      <Toggle label="본인이 70세 이상이에요" checked={p.me.elder} onChange={(v) => set("me", { elder: v })} />
      <Toggle label="본인이 만 15~34세 청년이에요" hint="2027년 귀속 월세 17%" checked={p.me.youth} onChange={(v) => set("me", { youth: v })} />
      {fam.map((m, i) => (
        <div className="fam" key={i}>
          <div className="row between"><b>{REL[m.rel]}</b><button type="button" className="link" onClick={() => set("family", fam.filter((_, j) => j !== i))}>빼기</button></div>
          {m.rel !== "spouse" && <NumberField id={"age" + i} label="2025년 말 나이(만)" value={m.age} suffix="세" onChange={(v) => setFam(i, { age: v })} />}
          <Toggle label={(Y >= 2027 ? "연 소득금액 300만" : "연 소득금액 100만") + " 원 이하예요"} hint={Y >= 2027 ? "근로소득만 있으면 총급여 750만 원 이하" : "근로소득만 있으면 총급여 500만 원 이하"} checked={m.incomeOk !== false} onChange={(v) => setFam(i, { incomeOk: v })} />
          <Toggle label="장애인이에요" checked={m.disabled} onChange={(v) => setFam(i, { disabled: v })} />
        </div>
      ))}
      <div className="seg">
        {Object.entries(REL).map(([k, l]) => <button type="button" key={k} onClick={() => set("family", [...fam, { rel: k, age: k === "spouse" ? null : null, incomeOk: true, disabled: false }])}>+ {l}</button>)}
      </div>
      {per.excluded > 0 && <div className="notice">⚠<span>{per.excluded}명은 나이·소득 요건이 안 맞아 기본공제에서 빠졌어요. (부모 60세 이상, 자녀 20세 이하, 형제 20세 이하·60세 이상, 장애인은 나이 무관)</span></div>}
    </Section>

    <Section title="연금·노란우산" badge="소득·세액공제">
      <Money id="np" label="국민연금 낸 금액" value={p.pay.nationalPension} onChange={(v) => set("pay", { nationalPension: v })} hint="직장 국민연금(근로자 부담분)도 합쳐서" />
      <Money id="um" label="노란우산공제 낸 금액" value={p.pay.umbrella} onChange={(v) => set("pay", { umbrella: v })} hint="사업소득 4천만 이하 600만·6천만 이하 500만·1억 이하 400만·초과 200만 한도" />
      <Money id="ps" label="연금저축 낸 금액" value={p.pay.pensionSavings} onChange={(v) => set("pay", { pensionSavings: v })} hint="600만 원까지" />
      <Money id="irp" label="IRP(개인형 퇴직연금) 낸 금액" value={p.pay.irp} onChange={(v) => set("pay", { irp: v })} hint="연금저축과 합쳐 900만 원까지" />
    </Section>

    {hasWage && (
      <Section title="카드·현금영수증 (근로자만)" badge="소득공제">
        <Money id="cc" label="신용카드" value={p.card.credit} onChange={(v) => set("card", { credit: v })} hint="공제율 15%" />
        <Money id="dc" label="체크카드·현금영수증" value={p.card.debit} onChange={(v) => set("card", { debit: v })} hint="공제율 30%" />
        <Money id="cu" label="도서·공연·박물관·영화·수영장·헬스장" value={p.card.culture} onChange={(v) => set("card", { culture: v })} hint="총급여 7천만 원 이하만 30% · 수영장·헬스장은 7월 이후분" />
        <Money id="mk" label="전통시장" value={p.card.market} onChange={(v) => set("card", { market: v })} hint="공제율 40%" />
        <Money id="tr" label="대중교통" value={p.card.transit} onChange={(v) => set("card", { transit: v })} hint="공제율 40%" />
        <p className="muted small">위 칸끼리 겹치지 않게 나눠 넣어 주세요. 총급여의 25%를 넘게 쓴 부분부터 공제돼요.</p>
      </Section>
    )}

    <Section title="보험·의료·교육·월세" badge={hasWage ? "세액공제" : p.me.faithful ? "성실사업자" : "근로자만"}>
      {!hasWage && <Toggle label="성실사업자예요" hint="요건을 채운 사업자는 의료·교육·월세 공제 가능" checked={p.me.faithful} onChange={(v) => set("me", { faithful: v })} />}
      {(hasWage || p.me.faithful) ? (<>
        {hasWage && <Money id="in" label="보장성 보험료" value={p.special.insurance} onChange={(v) => set("special", { insurance: v })} hint="12%, 100만 원 한도" />}
        {hasWage && <Money id="din" label="장애인 전용 보험료" value={p.special.disabledInsurance} onChange={(v) => set("special", { disabledInsurance: v })} hint="15%, 100만 원 한도" />}
        <Money id="ms" label="의료비 — 본인·65세 이상·장애인·6세 이하" value={p.special.medicalSelf} onChange={(v) => set("special", { medicalSelf: v })} hint="한도 없음, 15%" />
        <Money id="mo" label="의료비 — 그 밖의 가족" value={p.special.medicalOther} onChange={(v) => set("special", { medicalOther: v })} hint="700만 원 한도, 15%" />
        <Money id="mp" label="의료비 — 미숙아·선천성 이상아" value={p.special.medicalPrem} onChange={(v) => set("special", { medicalPrem: v })} hint="20%" />
        <Money id="mi" label="의료비 — 난임시술" value={p.special.medicalIvf} onChange={(v) => set("special", { medicalIvf: v })} hint="30% · 의료비는 총급여 3% 넘는 부분부터" />
        <Money id="es" label="교육비 — 본인" value={p.special.eduSelf} onChange={(v) => set("special", { eduSelf: v })} hint="전액 15%" />
        {kids.map((k, i) => (
          <div className="fam" key={i}>
            <div className="row between"><b>자녀 교육비 {i + 1}</b><button type="button" className="link" onClick={() => set("special", { eduKids: kids.filter((_, j) => j !== i) })}>빼기</button></div>
            <Toggle label="대학생이에요" hint="대학생 900만·그 외 300만 원 한도" checked={k.college} onChange={(v) => set("special", { eduKids: kids.map((x, j) => (j === i ? { ...x, college: v } : x)) })} />
            <Money id={"ek" + i} value={k.amount} onChange={(v) => set("special", { eduKids: kids.map((x, j) => (j === i ? { ...x, amount: v } : x)) })} />
          </div>
        ))}
        <div className="seg"><button type="button" onClick={() => set("special", { eduKids: [...kids, { amount: null, college: false }] })}>+ 자녀 교육비</button></div>
        <Money id="rent" label="월세 (1년 합계)" value={p.special.rent} onChange={(v) => set("special", { rent: v })} hint="무주택 세대주 · 총급여 8천만 원 이하 · 1,000만 원 한도" />
      </>) : <p className="muted small">사업소득만 있으면 이 공제 대신 표준세액공제 7만 원을 자동으로 받아요.</p>}
    </Section>

    <Section title="기부금" badge="세액공제">
      <Money id="dp" label="정치자금" value={p.donation.political} onChange={(v) => set("donation", { political: v })} hint="10만 원까지 100/110" />
      <Money id="dh" label="고향사랑기부금" value={p.donation.hometown} onChange={(v) => set("donation", { hometown: v })} hint="10만 원까지 100/110, 초과 15%" />
      <Money id="dsp" label="특례기부금 (국가·재난·대학 등)" value={p.donation.special} onChange={(v) => set("donation", { special: v })} />
      <Money id="dg" label="일반기부금 (종교단체 외)" value={p.donation.general} onChange={(v) => set("donation", { general: v })} />
      <Money id="dr" label="종교단체 기부금" value={p.donation.religious} onChange={(v) => set("donation", { religious: v })} />
      {!hasWage && <p className="muted small">사업소득만 있으면 특례·일반 기부금은 세액공제가 아니라 장부의 경비로 넣어요.</p>}
    </Section>

    <Section title="혼인·출산" badge="세액공제">
      {Y < 2027 && <Toggle label={`${Y}년에 혼인신고를 했어요 (생애 처음)`} checked={p.life.marriedThisYear} onChange={(v) => set("life", { marriedThisYear: v })} hint="50만 원" />}
      <div className="field"><label htmlFor="birth">{Y}년에 낳거나 입양한 아이</label>
        <select id="birth" value={p.life.birthOrder} onChange={(e) => set("life", { birthOrder: Number(e.target.value) })}>
          <option value={0}>없음</option><option value={1}>첫째 (30만 원)</option><option value={2}>둘째 (50만 원)</option><option value={3}>셋째 이상 (70만 원)</option>
        </select></div>
    </Section>

    <Section title="그 밖에">
      <Toggle label="홈택스로 직접 신고할 거예요" hint="전자신고세액공제 2만 원" checked={p.me.eFiling} onChange={(v) => set("me", { eFiling: v })} />
    </Section>
    <LiveSummary />
    <Link className="btn" href="/result/compare">신고 방식 비교하기</Link>
  </>);
}
