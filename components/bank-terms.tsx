import { bank } from "@/lib/bank";

export function BankTerms() {
 return <section className="section bank-terms">
  <h2>Тарифы и условия</h2>
  <p>30 000 ₽ — стоимость сопровождения Ermolova Travel. Ежегодное обслуживание оплачивается отдельно по тарифу банка.</p>
  <p>Условия приведены по предоставленным материалам. Перед оформлением уточните тарифы, лимиты и доступность операций у <a href="https://bakai.kg/">Бакай Банка</a>.</p>
  <div className="bank-grid">{bank.cards.map(([name, annual, daily]) => <article key={name}>
   <h3>{name}</h3><dl><dt>Обслуживание в год</dt><dd>{annual}</dd><dt>Суточный лимит</dt><dd>{daily}</dd></dl>
  </article>)}</div>
  <h3>Пополнение и операции</h3>
  <ul className="detail-list">{bank.operations.map(item => <li key={item}>{item}</li>)}</ul>
  <h3>Документы для оформления</h3>
  <ul className="detail-list">{bank.documents.map(item => <li key={item}>{item}</li>)}</ul>
  <p>Уточните у менеджера, как безопасно передать документы.</p>
 </section>;
}
