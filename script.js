document.addEventListener('DOMContentLoaded', () => {
  // Estado inicial
  let currentDate = new Date();

  // Toast de feedback
  const toast = document.getElementById('feedback-toast');
  function showToast(message = '✅ Ação realizada!') {
    if (toast) {
      toast.textContent = message;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2000);
    }
  }

  // Renderiza calendário
  const renderCalendar = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    document.getElementById('current-month-year').textContent = `${monthNames[month]} ${year}`;
    
    const calendarDatesEl = document.getElementById('calendar-dates');
    calendarDatesEl.innerHTML = '';

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const prevLast = new Date(year, month, 0).getDate();

    // Dias do mês anterior
    for (let i = firstDay - 1; i >= 0; i--) {
      const el = document.createElement('div');
      el.className = 'day disabled';
      el.textContent = prevLast - i;
      calendarDatesEl.appendChild(el);
    }

    // Dias do mês atual
    const today = new Date();
    for (let i = 1; i <= lastDate; i++) {
      const el = document.createElement('div');
      el.className = 'day';
      el.textContent = i;

      if (
        year < today.getFullYear() ||
        (year === today.getFullYear() && month < today.getMonth()) ||
        (year === today.getFullYear() && month === today.getMonth() && i < today.getDate())
      ) {
        el.classList.add('disabled');
      } else {
        el.addEventListener('click', () => {
          document.querySelectorAll('.day.selected').forEach(d => d.classList.remove('selected'));
          el.classList.add('selected');
          // ✅ Salva no escopo global
          window.selectedDate = { day: i, month: month + 1, year };
          showToast('✅ Data selecionada!');
        });
      }
      calendarDatesEl.appendChild(el);
    }

    // Dias do próximo mês
    const totalCells = 42;
    const usedCells = firstDay + lastDate;
    const nextDays = totalCells - usedCells;
    for (let i = 1; i <= nextDays; i++) {
      const el = document.createElement('div');
      el.className = 'day disabled';
      el.textContent = i;
      calendarDatesEl.appendChild(el);
    }
  };

  // Navegação do calendário
  document.querySelector('.prev')?.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar(currentDate);
  });
  document.querySelector('.next')?.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar(currentDate);
  });
  renderCalendar(currentDate);

  // Seleção de horário
  document.querySelectorAll('.slot').forEach(slot => {
    slot.addEventListener('click', () => {
      document.querySelectorAll('.slot').forEach(s => s.classList.remove('active'));
      slot.classList.add('active');
      // ✅ Salva no escopo global
      window.selectedTime = slot.textContent.split(' ')[0];
      showToast('✅ Horário selecionado!');
    });
  });

  // Carrega horários ocupados (opcional, para cache local)
  async function carregarHorariosOcupados() {
    try {
      const url = "https://script.google.com/macros/s/AKfycbwBsPzWZBavtDPp7nLDCWwKGQHsmkRxZzMCY5_QYUUUffjuafeGfbnWjHZvDry0NXUs/exec";
      const response = await fetch(url);
      window.horariosOcupados = await response.json();
    } catch (e) {
      console.warn("Não foi possível carregar horários ocupados");
    }
  }
  carregarHorariosOcupados();

  // FAQ interativo
  document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      item.classList.toggle('active');
    });
  });

  // Botão "voltar ao topo"
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.style.display = window.scrollY > 600 ? 'flex' : 'none';
    });
  }

  // Scroll suave
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        window.scrollTo({
          top: target.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });
});

// ✅ AGENDAMENTO VIA WHATSAPP (com delegação de eventos)
document.addEventListener('click', function(e) {
  if (e.target && e.target.id === 'confirm-booking') {
    e.preventDefault();

    const selectedDate = window.selectedDate;
    const selectedTime = window.selectedTime;

    if (!selectedDate || !selectedTime) {
      alert('⚠️ Por favor, selecione uma data e um horário.');
      return;
    }

    const data = `${String(selectedDate.day).padStart(2, '0')}/${String(selectedDate.month).padStart(2, '0')}/${selectedDate.year}`;
    const horario = selectedTime;

    // Verifica cache local (evita conflitos recentes)
    const ocupado = window.horariosOcupados?.some(
      h => h.date === data && h.time === horario
    );

    if (ocupado) {
      alert('⚠️ Este horário já foi reservado. Por favor, escolha outro.');
      return;
    }

    // ✅ Abre WhatsApp imediatamente
    const message = `Olá! Gostaria de agendar no dia ${data} às ${horario}.`;
    const whatsappUrl = `https://wa.me/5585998421339?text=${encodeURIComponent(message)}`;
    const newWindow = window.open(whatsappUrl, '_blank');

    if (!newWindow) {
      alert('⚠️ Pop-up bloqueado. Permita pop-ups e tente novamente.');
    } else {
      const toast = document.getElementById('feedback-toast');
      if (toast) {
        toast.textContent = '🚀 WhatsApp aberto!';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
      }
    }
  }
});