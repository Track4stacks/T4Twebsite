{
  const totals = (plan, dogs, perWeek) => {
    const each = plan.perSession[dogs];
    const runs = plan.perWeek ? perWeek * 4 : plan.runs;
    return { each, runs, total: each * runs };
  };

  // Pricing & Plans page: dog picker, Sprint frequency, quiz
  const section = document.getElementById('plans');
  if (section) {
    const plans = JSON.parse(section.dataset.plans);
    const freq = document.getElementById('sprint-freq');
    const update = () => {
      const dogs = section.querySelector('input[name=dogs]:checked').value;
      for (const plan of plans) {
        const card = document.getElementById(`plan-${plan.id}`);
        const { each, runs, total } = totals(plan, dogs, Number(freq.value));
        card.querySelector('[data-each]').textContent = `$${each}`;
        card.querySelector('[data-total]').textContent = `${runs} sessions, $${total} every 4 weeks`;
        const link = card.querySelector('[data-start]');
        const query = new URLSearchParams({ plan: plan.id, dogs });
        if (plan.perWeek) query.set('perWeek', freq.value);
        link.href = `${link.getAttribute('href').split('?')[0]}?${query}`;
      }
    };
    section.addEventListener('change', update);
    update();

    const quiz = document.getElementById('quiz-form');
    const result = quiz.querySelector('.quiz-result');
    const advice = {
      trot: 'Your dog’s routine already sounds well-managed. Trot’s sessions every other week add structure without over-scheduling.',
      stride: 'Weekly sessions look like a strong fit: enough consistency to burn off extra energy and start showing real results.',
      sprint: 'With that much energy, and those habits, more frequent sessions will make the biggest difference. Start Sprint around 3 to 4 times a week and adjust from there.',
    };
    quiz.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(quiz);
      if (!data.has('energy') || !data.has('exercise')) {
        result.textContent = 'Please answer the first two questions to get a recommendation.';
        return;
      }
      const score = Number(data.get('energy')) + Number(data.get('exercise')) + data.getAll('habit').length;
      const id = score <= 2 ? 'trot' : score <= 5 ? 'stride' : 'sprint';
      const heading = document.createElement('h3');
      heading.textContent = `We’d start with ${plans.find(p => p.id === id).name}`;
      const text = document.createElement('p');
      text.textContent = advice[id];
      const link = document.createElement('a');
      link.href = `#plan-${id}`;
      link.className = 'text-link';
      link.textContent = 'See this plan';
      result.replaceChildren(heading, text, link);
    });
  }

  // Subscription form: plan summary
  const signup = document.getElementById('signup');
  if (signup) {
    const plans = JSON.parse(signup.dataset.plans);
    const plan = document.getElementById('s-plan');
    const dogs = document.getElementById('s-dogs');
    const freq = document.getElementById('s-freq');
    const row = document.getElementById('s-freq-row');
    const query = new URLSearchParams(location.search);
    const choose = (select, value) => { if ([...select.options].some(o => o.value === value)) select.value = value; };
    choose(plan, query.get('plan'));
    choose(dogs, query.get('dogs'));
    choose(freq, query.get('perWeek'));
    const update = () => {
      const picked = plans.find(p => p.id === plan.value);
      row.hidden = !picked.perWeek;
      freq.disabled = !picked.perWeek;
      const { each, runs, total } = totals(picked, dogs.value, Number(freq.value));
      document.getElementById('s-summary').textContent = `${picked.name}: ${runs} sessions at $${each} each, $${total} every 4 weeks, plus applicable taxes.`;
    };
    signup.addEventListener('change', update);
    update();
  }
}
