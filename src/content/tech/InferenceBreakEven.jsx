import EmbeddedPage from '../../components/EmbeddedPage';
import styles from '../../pages/TechPost.module.css';

export default function InferenceBreakEven() {
  return (
    <>
      <p>
        I run Folding@home on my GPU at home, and it got me wondering: how much
        of the time does a data-centre GPU need to be serving customers before
        it pays for itself? My guess was about 25%.
      </p>
      <p>
        I worked it through with Claude&apos;s help, and it came out lower. This
        is the share of capacity you need to sell at $3 per million output
        tokens, roughly today&apos;s price for a large open model:
      </p>
      <table>
        <thead>
          <tr>
            <th>Nvidia rack</th>
            <th>Live</th>
            <th>Batch, at half price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>GB300</td>
            <td>12%</td>
            <td>9%</td>
          </tr>
          <tr>
            <td>Vera Rubin</td>
            <td>7%</td>
            <td>8%</td>
          </tr>
        </tbody>
      </table>
      <p>
        Live means someone is waiting for the answer. Batch means results within
        24 hours, at a discount. You can change the rack, the price and the
        other assumptions here:
      </p>

      <EmbeddedPage
        src="/31ad7f171f9c22/"
        title="Interactive chart: break-even by token price, for live and batch inference"
        hide=".top, .mini"
        className={styles.wide}
      />

      <h2>Why the dearer rack breaks even sooner</h2>
      <p>
        I estimate that Vera Rubin costs about $5.40 per GPU-hour to own and
        run, against $3.50 for GB300. But in that hour it makes about 2.6 times
        as many live tokens, and 1.7 times as many batch tokens. It is cheaper
        per token, not per hour.
      </p>
      <p>
        That assumes both racks sell tokens at the same price. If Vera
        Rubin&apos;s lower costs pull prices down, GB300 owners get squeezed.
      </p>

      <h2>Keeping the GPUs busy</h2>
      <p>
        Live traffic follows people. With sovereign inference, most customers
        are in one region, so I&apos;d guess you lose around half the capacity
        when they are offline. Batch can fill that time at a discount.{' '}
        <a href="https://doubleword.ai/pricing/" target="_blank" rel="noreferrer">
          Doubleword
        </a>{' '}
        already sells the same models at realtime, async and 24-hour batch
        prices. Offering both a serverless API and dedicated capacity looks like
        a good option too.
      </p>
      <p>
        On a GB300, a full hour of half-price batch earns about a third more
        than a full hour of live, because the GPU can work on more requests at
        once. On Vera Rubin it earns about 9% less. Either way, it beats an idle
        GPU.
      </p>

      <h2>What would change the answer</h2>
      <ul>
        <li>
          <strong>Falling prices.</strong> Below about $0.90 per million output
          tokens, live on a GB300 needs more than 40% of its capacity sold. One
          vendor&apos;s guide puts normal live use at 20–40%.
        </li>
        <li>
          <strong>A different workload.</strong> These figures assume 70% of
          benchmark speed, on a test with short prompts and long answers. With
          long prompts and short answers, live on a GB300 needs about 20–65%,
          depending on how fast each reply has to be.
        </li>
        <li>
          <strong>Better Vera Rubin data.</strong> Its figures rest on a preview
          benchmark entry and an estimated rack price.
        </li>
      </ul>
      <p>
        The full calculation and sources are at the bottom of the chart, under
        &ldquo;How it is worked out, and sources&rdquo;.
      </p>
    </>
  );
}
