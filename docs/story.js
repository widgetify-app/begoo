{
	const root = document.documentElement
	const $ = (selector) => document.querySelector(selector)
	const all = (selector) => [...document.querySelectorAll(selector)]
	const calm = matchMedia('(prefers-reduced-motion: reduce)')

	const STEP = 0.85
	const END = 6.9
	const SHAPE = [0.45, 0.8, 0.6, 1, 0.5]

	const SHEETS = [
		{ up: [0.35, 1], out: [3, 3.6] },
		{ up: [4.5, 5.1], out: [5.9, 6.5] },
	]

	const TRAVEL = [
		{ from: 'hero', to: 'typing', at: [0.35, 1.05] },
		{ from: 'typing', to: 'languages', at: [3, 3.6] },
		{ from: 'languages', to: 'private', at: [4.5, 5.1] },
		{ from: 'private', to: 'end', at: [5.9, 6.5] },
	]

	const WORDS = [1.15, 2.05]
	const DRAIN = [2.15, 2.6]
	const ZOOM = [4.8, 5.5]

	const top = $('.top')
	const hero = $('.hero')
	const languages = $('.languages')
	const end = $('.end')
	const sheets = all('.sheet')
	const steps = all('[data-step]')
	const rows = all('.row')
	const bars = all('.bars i')
	const device = $('.device')
	const claims = all('.private > :is(h2, p)')
	const written = $('.written')
	const line = $('.live u')

	let size = { width: 0, height: 0 }
	let slots = {}
	let loud = 0
	let lastY = scrollY
	let drawn = ''

	const clamp = (value) => Math.min(1, Math.max(0, value))
	const mix = (a, b, share) => a + (b - a) * share
	const part = (at, [from, to]) => clamp((at - from) / (to - from))

	const ease = (share) => share * share * (3 - 2 * share)

	function setLanguage(language) {
		root.lang = language
		root.dir = language === 'fa' ? 'rtl' : 'ltr'
		document.title = language === 'fa' ? 'بگو' : 'Begoo'
		$('#language').ariaLabel = language === 'fa' ? 'English' : 'فارسی'
		measure()
	}

	function savedLanguage() {
		const asked = new URLSearchParams(location.search).get('lang')
		if (asked === 'fa' || asked === 'en') return asked

		try {
			return localStorage.getItem('language') === 'fa' ? 'fa' : 'en'
		} catch {
			return 'en'
		}
	}

	function measure() {
		const isPinned = !calm.matches
		root.classList.toggle('pinned', isPinned)
		if (!isPinned) return

		const stage = $('.stage')
		size = { width: stage.clientWidth, height: stage.clientHeight }
		root.style.setProperty('--length', size.height * (END * STEP + 1))

		for (const element of [...sheets, device, ...rows]) element.style.transform = 'none'
		const origin = stage.getBoundingClientRect()

		slots = Object.fromEntries(
			all('[data-slot]').map((slot) => {
				const isWave = slot.classList.contains('wave')
				const box = slot.getBoundingClientRect()

				const places = [...slot.children].map((child) => ({
					x: box.left - origin.left + child.offsetLeft,
					y: box.top - origin.top + child.offsetTop,
					width: child.offsetWidth,
					height: child.offsetHeight,
				}))

				return [slot.dataset.slot, { isWave, places }]
			})
		)

		drawn = ''
	}

	function sheetY(index, at) {
		const { up, out } = SHEETS[index]
		return (1 - ease(part(at, up)) - ease(part(at, out))) * size.height
	}

	function place(name, index, at, seconds) {
		const { isWave, places } = slots[name]
		const spot = { ...places[index] }

		if (name === 'typing') spot.y += sheetY(0, at)

		if (name === 'private') {
			const zoom = zoomAt(at)
			const middle = places[2].x + places[2].width / 2
			const centre = spot.y + spot.height / 2
			const x = middle + (spot.x + spot.width / 2 - middle) * zoom

			spot.width *= zoom
			spot.height *= zoom
			spot.x = x - spot.width / 2
			spot.y = centre - spot.height / 2 + sheetY(1, at)
		}

		const wobble = Math.abs(Math.sin(seconds * 5.2 + index * 1.7))
		const full = spot.height

		if (isWave) {
			const rest = name === 'private' ? 0.4 : 0.12
			const level = Math.max(rest, loud) * SHAPE[index] * (0.5 + 0.5 * wobble)
			spot.height = Math.max(spot.width, full * level)
		} else {
			spot.height = full * (1 + (name === 'hero' ? 0.16 * loud * (wobble - 0.5) : 0))
		}

		spot.y += (full - spot.height) / 2
		return spot
	}

	function zoomAt(at) {
		return mix(1.7, 1, ease(part(at, ZOOM)))
	}

	function drawBars(at, seconds) {
		const trip = TRAVEL.find(({ at: [, arrives] }) => at < arrives) ?? TRAVEL.at(-1)
		const covers = sheets.map((_, index) => sheetY(index, at))

		bars.forEach((bar, index) => {
			const share = ease(clamp(part(at, trip.at) * 1.35 - index * 0.0875))
			const from = place(trip.from, index, at, seconds)
			const to = place(trip.to, index, at, seconds)
			const lift = Math.sin(share * Math.PI) * size.height * 0.05 * (index % 2 ? 1 : -1)
			const x = mix(from.x, to.x, share)
			const y = mix(from.y, to.y, share) + lift
			const height = mix(from.height, to.height, share)
			const middle = y + height / 2
			const isOnSheet = covers.some((cover) => middle > cover && middle < cover + size.height)
			const isInDisc = trip.to === 'end' && share > 0.8

			bar.style.width = `${mix(from.width, to.width, share)}px`
			bar.style.height = `${height}px`
			bar.style.transform = `translate(${x}px, ${y}px)`
			bar.style.background = isOnSheet || isInDisc ? '#0b7f78' : '#fff'
		})
	}

	function show(element, amount, shift = 0) {
		element.style.opacity = amount
		element.style.visibility = amount > 0.01 ? 'visible' : 'hidden'
		element.style.transform = shift ? `translateY(${shift}px)` : 'none'
	}

	function drawTyping(at) {
		const live = all('.live > span').find((span) => span.lang === root.lang)
		const list = [...live.children]
		const said = part(at, WORDS) * list.length
		const isWritten = at >= DRAIN[1]

		list.forEach((word, index) => {
			word.style.display = !isWritten && said > index ? 'inline' : 'none'
		})

		const drain = part(at, DRAIN)
		line.style.transform = `scaleX(${drain > 0 && !isWritten ? 1 - drain : 0})`
		written.style.visibility = isWritten ? 'visible' : 'hidden'
		written.style.position = isWritten ? 'static' : 'absolute'

		const step = at < 1.55 ? 0 : at < 2.15 ? 1 : 2
		steps.forEach((title, index) => show(title, index === step ? part(at, [0.9, 1.12]) : 0))
	}

	function drawStory(at) {
		show(hero, 1 - part(at, [0.25, 0.7]), -part(at, [0.25, 0.9]) * size.height * 0.12)
		show(languages, at > 2.9 && at < 5.2 ? 1 : 0)
		show(end, at > 5.8 ? 1 : 0)

		sheets.forEach((sheet, index) => {
			const y = sheetY(index, at)
			sheet.style.transform = `translateY(${y}px)`
			sheet.style.visibility = Math.abs(y) < size.height ? 'visible' : 'hidden'
		})

		rows.forEach((row, index) => {
			const share = part(at, [2.9, 5.2])
			const room = row.scrollWidth - size.width
			const x = -room * (index ? 0.62 - 0.5 * share : 0.12 + 0.5 * share)
			row.style.transform = `translateX(${x}px)`
		})

		for (const text of claims) show(text, part(at, [5, 5.3]) - part(at, [5.8, 6.05]))
		device.style.transform = `scale(${zoomAt(at)})`
		drawTyping(at)

		const isDark = sheets.some((_, index) => {
			const y = sheetY(index, at)
			return y < 34 && y > 34 - size.height
		})

		top.classList.toggle('dark', isDark)
	}

	function frame(now) {
		requestAnimationFrame(frame)
		if (calm.matches || !size.height) return

		const moved = Math.abs(scrollY - lastY) / size.height
		lastY = scrollY
		loud = Math.max(loud * 0.93, Math.min(1, moved * 28))

		const at = scrollY / (size.height * STEP)
		const key = `${at.toFixed(4)} ${root.lang}`

		if (key !== drawn) {
			drawn = key
			drawStory(at)
		}

		drawBars(at, now / 1000)
	}

	$('#language').addEventListener('click', () => {
		const next = root.lang === 'fa' ? 'en' : 'fa'
		const at = size.height ? scrollY / size.height : 0
		setLanguage(next)
		scrollTo(0, at * size.height)

		try {
			localStorage.setItem('language', next)
		} catch {}
	})

	calm.addEventListener('change', () => location.reload())
	addEventListener('resize', measure)
	document.fonts.ready.then(measure)
	setLanguage(savedLanguage())
	requestAnimationFrame(frame)
}
