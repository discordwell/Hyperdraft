/** The packet a pack comes in. */
import { Painting } from '../../kit';
import './wrap.css';

const PAINTINGS = ['90a57c0e-fa61-45ef-955d-d296403967d5', '92e78cec-aaf9-4fe8-887b-b7e356d63315', '28667c8b-d02c-4e57-a050-1549207b65d1'];
const WORDS = ['First', 'Second', 'Third'];

/** `nth`: the first, second or third pack of a draft. */
export function Wrap({ nth, art }: { nth: 1 | 2 | 3; art?: string }) {
  return (
    <>
      <span className="dr-wrap-top" />
      <span className="dr-wrap-body"><Painting art={`cube/art/${art ?? PAINTINGS[nth - 1]}`} width={640} /><b>Draft</b><i>{WORDS[nth - 1]} pack</i></span>
    </>
  );
}
