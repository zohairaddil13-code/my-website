(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsCustomCursor = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const scrollProgress = document.querySelector('.scroll-progress > span');
    const heroVisualForScroll = document.querySelector('.hero-visual');
    const themePicker = document.querySelector('[data-theme-picker]');
    const themeTrigger = document.querySelector('[data-theme-trigger]');
    const themeIcon = document.querySelector('[data-theme-icon]');
    const themeChoices = [...document.querySelectorAll('[data-theme-choice]')];
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    let themePreference = document.documentElement.dataset.themePreference || 'system';

    const applyTheme = preference => {
        themePreference = preference;
        const isDark = preference === 'dark' || (preference === 'system' && systemThemeQuery.matches);
        document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
        document.documentElement.dataset.themePreference = preference;
        if (themeColorMeta) {
            themeColorMeta.content = isDark ? '#0e1410' : '#f7f8f5';
        }
        if (themeIcon instanceof HTMLElement) {
            themeIcon.textContent = preference === 'dark' ? '☾' : preference === 'light' ? '☀' : '◐';
        }
        if (themeTrigger instanceof HTMLElement) {
            const label = preference.charAt(0).toUpperCase() + preference.slice(1);
            themeTrigger.setAttribute('aria-label', `Color theme: ${label}`);
        }
        themeChoices.forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.themeChoice === preference));
        });
    };

    applyTheme(themePreference);

    if (systemThemeQuery.addEventListener) {
        systemThemeQuery.addEventListener('change', () => {
            if (themePreference === 'system') applyTheme('system');
        });
    } else {
        systemThemeQuery.addListener(() => {
            if (themePreference === 'system') applyTheme('system');
        });
    }

    themeChoices.forEach(button => {
        button.addEventListener('click', () => {
            const preference = button.dataset.themeChoice;
            if (preference !== 'system' && preference !== 'light' && preference !== 'dark') return;
            try {
                localStorage.setItem('haadtech-color-theme', preference);
            } catch (error) {
                console.error('Unable to save the color theme preference.', error);
            }
            applyTheme(preference);
            if (themePicker instanceof HTMLDetailsElement) {
                themePicker.open = false;
            }
            if (themeTrigger instanceof HTMLElement) themeTrigger.focus();
        });
    });

    if (themePicker instanceof HTMLDetailsElement) {
        themePicker.addEventListener('keydown', event => {
            if (event.key !== 'Escape') return;
            themePicker.open = false;
            if (themeTrigger instanceof HTMLElement) themeTrigger.focus();
        });
        document.addEventListener('click', event => {
            if (event.target instanceof Node && !themePicker.contains(event.target)) {
                themePicker.open = false;
            }
        });
    }

    const rotatingCopy = document.querySelector('[data-rotating-copy]');
    if (rotatingCopy instanceof HTMLElement && !prefersReducedMotion) {
        const phrases = ['One clear picture.', 'One steady rhythm.', 'One connected flow.'];
        let phraseIndex = 0;
        let rotationTimer;

        const rotatePhrase = () => {
            rotatingCopy.classList.add('is-changing');
            window.setTimeout(() => {
                phraseIndex = (phraseIndex + 1) % phrases.length;
                rotatingCopy.textContent = phrases[phraseIndex];
                rotatingCopy.classList.remove('is-changing');
            }, 240);
        };

        const startRotation = () => {
            rotationTimer = window.setInterval(rotatePhrase, 3200);
        };

        startRotation();
        document.addEventListener('visibilitychange', () => {
            window.clearInterval(rotationTimer);
            if (!document.hidden) startRotation();
        });
    }

    if (!prefersReducedMotion && supportsCustomCursor) {
        const tiltTargets = document.querySelectorAll(
            '.feature-card, .tour-shell, .demo-video-card, .demo-video-chapters, .showcase-card, .detail-card, .setup-steps > li'
        );
        let activeTiltTarget;

        const resetTilt = target => {
            target.classList.remove('is-tilting');
            target.style.removeProperty('--tilt-x');
            target.style.removeProperty('--tilt-y');
            target.style.removeProperty('--glare-x');
            target.style.removeProperty('--glare-y');
        };

        tiltTargets.forEach(target => target.classList.add('has-3d-tilt'));

        document.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            const target = event.target instanceof Element
                ? event.target.closest('.has-3d-tilt')
                : null;

            if (activeTiltTarget !== target) {
                if (activeTiltTarget) resetTilt(activeTiltTarget);
                activeTiltTarget = target instanceof HTMLElement ? target : undefined;
                activeTiltTarget?.classList.add('has-3d-tilt', 'is-tilting');
            }
            if (!activeTiltTarget) return;

            const bounds = activeTiltTarget.getBoundingClientRect();
            const horizontal = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)) * 2 - 1;
            const vertical = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)) * 2 - 1;
            activeTiltTarget.style.setProperty('--tilt-x', `${(-vertical * 5).toFixed(2)}deg`);
            activeTiltTarget.style.setProperty('--tilt-y', `${(horizontal * 7).toFixed(2)}deg`);
            activeTiltTarget.style.setProperty('--glare-x', `${((horizontal + 1) * 50).toFixed(1)}%`);
            activeTiltTarget.style.setProperty('--glare-y', `${((vertical + 1) * 50).toFixed(1)}%`);
        }, { passive: true });

        document.addEventListener('pointerout', event => {
            if (!(event.target instanceof Element)) return;
            const target = event.target.closest('.has-3d-tilt');
            if (
                target instanceof HTMLElement &&
                !target.contains(event.relatedTarget) &&
                activeTiltTarget === target
            ) {
                resetTilt(target);
                activeTiltTarget = undefined;
            }
        });

        document.documentElement.addEventListener('pointerleave', () => {
            if (!activeTiltTarget) return;
            resetTilt(activeTiltTarget);
            activeTiltTarget = undefined;
        });
    }

    if (!prefersReducedMotion && supportsCustomCursor) {
        const cursor = document.querySelector('.custom-cursor');
        const aura = cursor?.querySelector('.custom-cursor-aura');
        const label = cursor?.querySelector('.custom-cursor-label');

        if (cursor instanceof HTMLElement && aura instanceof HTMLElement && label instanceof HTMLElement) {
            document.body.classList.add('has-custom-cursor');
            let pointerX = 0;
            let pointerY = 0;
            let auraX = 0;
            let auraY = 0;
            let cursorFrame = 0;

            const moveCursor = () => {
                auraX += (pointerX - auraX) * .14;
                auraY += (pointerY - auraY) * .14;
                cursor.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
                aura.style.transform = `translate3d(${(auraX - pointerX).toFixed(1)}px, ${(auraY - pointerY).toFixed(1)}px, 0) translate3d(-50%, -50%, 0)`;

                if (Math.abs(pointerX - auraX) > .5 || Math.abs(pointerY - auraY) > .5) {
                    cursorFrame = window.requestAnimationFrame(moveCursor);
                } else {
                    auraX = pointerX;
                    auraY = pointerY;
                    cursorFrame = 0;
                }
            };

            document.addEventListener('pointermove', event => {
                if (event.pointerType !== 'mouse') return;

                const target = event.target;
                if (
                    target instanceof Element &&
                    target.closest('input, textarea, select, [contenteditable="true"], video, iframe')
                ) {
                    cursor.classList.remove('is-visible', 'is-interactive');
                    return;
                }

                pointerX = event.clientX;
                pointerY = event.clientY;
                cursor.classList.add('is-visible');
                const labeledTarget = target instanceof Element ? target.closest('[data-cursor-label]') : null;
                const cursorLabel = labeledTarget?.getAttribute('data-cursor-label') ||
                    (target instanceof Element && target.closest('.image-trigger') ? 'VIEW' : '');
                label.textContent = cursorLabel;
                cursor.classList.toggle('has-label', Boolean(cursorLabel));
                cursor.classList.toggle(
                    'is-interactive',
                    target instanceof Element &&
                    Boolean(target.closest('a, button, summary, [role="button"], .image-trigger')) ||
                    Boolean(cursorLabel)
                );

                if (!cursorFrame) {
                    cursorFrame = window.requestAnimationFrame(moveCursor);
                }
            }, { passive: true });

            document.documentElement.addEventListener('pointerleave', () => {
                cursor.classList.remove('is-visible', 'is-interactive');
            });
        }
    }

    if (scrollProgress) {
        let progressFrame = 0;
        const updateScrollProgress = () => {
            if (progressFrame) return;
            progressFrame = window.requestAnimationFrame(() => {
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
                const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
                scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
                if (heroVisualForScroll && !prefersReducedMotion) {
                    const shift = Math.min(window.scrollY, window.innerHeight * .8) * -.065;
                    heroVisualForScroll.style.setProperty('--scroll-shift', `${shift.toFixed(1)}px`);
                }
                progressFrame = 0;
            });
        };

        window.addEventListener('scroll', updateScrollProgress, { passive: true });
        window.addEventListener('resize', updateScrollProgress);
        updateScrollProgress();
    }

    const heroVisual = document.querySelector('.hero-visual');
    const monitorHousing = heroVisual?.querySelector('.monitor-housing');

    if (
        heroVisual &&
        monitorHousing
    ) {
        let pointerFrame = 0;
        let pointerX = 0;
        let pointerY = 0;

        const resetPointer = () => {
            heroVisual.classList.remove('is-pointer-active');
            heroVisual.style.setProperty('--pointer-x', '50%');
            heroVisual.style.setProperty('--pointer-y', '50%');
            heroVisual.style.setProperty('--tilt-x', '2deg');
            heroVisual.style.setProperty('--tilt-y', '0deg');
            heroVisual.style.setProperty('--shift-x', '0px');
            heroVisual.style.setProperty('--shift-y', '0px');
            heroVisual.style.setProperty('--glow-shift-x', '0px');
            heroVisual.style.setProperty('--glow-shift-y', '0px');
            heroVisual.querySelectorAll('[data-pointer-depth]').forEach(element => {
                element.style.translate = '0px 0px';
            });
        };

        heroVisual.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                resetPointer();
                return;
            }

            const bounds = heroVisual.getBoundingClientRect();
            pointerX = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
            pointerY = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));

            if (pointerFrame) return;
            pointerFrame = window.requestAnimationFrame(() => {
                const horizontal = pointerX * 2 - 1;
                const vertical = pointerY * 2 - 1;
                heroVisual.classList.add('is-pointer-active');
                heroVisual.style.setProperty('--pointer-x', `${(pointerX * 100).toFixed(1)}%`);
                heroVisual.style.setProperty('--pointer-y', `${(pointerY * 100).toFixed(1)}%`);
                heroVisual.style.setProperty('--tilt-x', `${(2 - vertical * 5).toFixed(2)}deg`);
                heroVisual.style.setProperty('--tilt-y', `${(horizontal * 7).toFixed(2)}deg`);
                heroVisual.style.setProperty('--shift-x', `${(horizontal * 5).toFixed(1)}px`);
                heroVisual.style.setProperty('--shift-y', `${(vertical * 4).toFixed(1)}px`);
                heroVisual.style.setProperty('--glow-shift-x', `${(-horizontal * 2.5).toFixed(1)}px`);
                heroVisual.style.setProperty('--glow-shift-y', `${(-vertical * 2).toFixed(1)}px`);
                heroVisual.querySelectorAll('[data-pointer-depth]').forEach(element => {
                    const depth = Number(element.dataset.pointerDepth);
                    element.style.translate = `${(-horizontal * depth).toFixed(1)}px ${(-vertical * depth).toFixed(1)}px`;
                });
                pointerFrame = 0;
            });
        });

        heroVisual.addEventListener('pointerleave', resetPointer);
    }

    const revealTargets = document.querySelectorAll(
        '.section-heading, .feature-card, .tour-shell, .demo-video-card, .demo-video-chapters, .privacy-note, .detail-card, .setup-steps > li, .faq-list details, .closing'
    );

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });

        revealTargets.forEach((element, index) => {
            element.classList.add('scroll-reveal');
            element.style.setProperty('--reveal-delay', `${(index % 3) * 90}ms`);
            revealObserver.observe(element);
        });
    }

    const demoVideo = document.querySelector('[data-demo-video]');
    if (demoVideo instanceof HTMLVideoElement) {
        const videoFrame = demoVideo.closest('.demo-video-frame');
        const playCover = videoFrame?.querySelector('[data-video-play]');
        const playError = videoFrame?.querySelector('[data-video-error]');
        const chapters = [...document.querySelectorAll('[data-video-time]')];

        const updateActiveChapter = () => {
            let activeChapter = chapters[0];
            chapters.forEach(button => {
                if (Number(button.dataset.videoTime) <= demoVideo.currentTime) {
                    activeChapter = button;
                }
            });
            chapters.forEach(button => {
                if (button === activeChapter) {
                    button.setAttribute('aria-current', 'time');
                } else {
                    button.removeAttribute('aria-current');
                }
            });
        };

        if (playCover instanceof HTMLButtonElement && playError instanceof HTMLElement) {
            demoVideo.addEventListener('playing', () => {
                videoFrame?.classList.add('is-playing');
                playCover.classList.add('is-dismissed');
                window.setTimeout(() => {
                    playCover.hidden = true;
                }, 250);
            });

            demoVideo.addEventListener('pause', () => videoFrame?.classList.remove('is-playing'));

            playCover.addEventListener('click', () => {
                playError.hidden = true;
                demoVideo.play().catch(error => {
                    playError.hidden = false;
                    if (error.name !== 'NotAllowedError') {
                        console.error('Unable to play the Retail POS video.', error);
                    }
                });
            });
        }

        demoVideo.addEventListener('timeupdate', updateActiveChapter);
        demoVideo.addEventListener('seeked', updateActiveChapter);
        updateActiveChapter();

        chapters.forEach(button => {
            button.addEventListener('click', () => {
                const seekToChapter = () => {
                    demoVideo.currentTime = Number(button.dataset.videoTime);
                };

                if (demoVideo.readyState >= HTMLMediaElement.HAVE_METADATA) {
                    seekToChapter();
                } else {
                    demoVideo.addEventListener('loadedmetadata', seekToChapter, { once: true });
                }
            });
        });
    }

    const root = document.querySelector('[data-tour]');
    if (root) {
        const steps = [
            {
                id: 'sale',
                kicker: 'STEP 01 · CHECKOUT',
                title: 'A smoother sale, start to finish.',
                description: 'Find products by name, SKU, or barcode. Build the cart, review the total, choose a payment method, and complete checkout.',
                items: ['Search or scan a product.', 'Review items, customer, discount, and tax.', 'Choose payment and complete the sale.']
            },
            {
                id: 'combo',
                kicker: 'STEP 02 · COMBOS',
                title: 'Bring related products together.',
                description: 'Choose active component products, set their quantities, and give the bundle a single selling price.',
                items: ['Create and stock the component products.', 'Set each included quantity.', 'Save the bundle; availability follows component stock.']
            },
            {
                id: 'barcode',
                kicker: 'STEP 03 · BARCODE LABELS',
                title: 'Make products easier to scan.',
                description: 'Use an assigned barcode or generate a unique internal EAN-13, then print a test label from the browser.',
                items: ['Find the item in Products.', 'Create an internal barcode if needed.', 'Print at actual size on matching label stock.']
            },
            {
                id: 'print',
                kicker: 'STEP 04 · PRINTING',
                title: 'Send each print job where it belongs.',
                description: 'Print from the browser or configure network printers for receipts, store copies, and kitchen tickets.',
                items: ['Connect a supported printer on the private network.', 'Configure the printer type and address.', 'Send a test print and keep a manual fallback.']
            },
            {
                id: 'offline',
                kicker: 'STEP 05 · OFFLINE REGISTER',
                title: 'Keep checkout moving through an outage.',
                description: 'Prepare the register while online, use its saved catalog during an outage, then review and sync queued sales.',
                items: ['Prepare the offline register and catalog online.', 'Sell from the same device and browser.', 'Reconnect, review the queue, and sync safely.']
            }
        ];
        const tabs = [...root.querySelectorAll('[data-tour-tab]')];
        const panels = [...root.querySelectorAll('[data-tour-panel]')];
        const kicker = root.querySelector('#tour-kicker');
        const heading = root.querySelector('#tour-heading');
        const description = root.querySelector('#tour-description');
        const list = root.querySelector('#tour-steps');
        const progress = root.querySelector('#tour-progress');
        const playButton = root.querySelector('[data-tour-play]');
        let activeIndex = 0;
        let timer;

        function stopPlayback() {
            window.clearInterval(timer);
            timer = undefined;
            playButton.setAttribute('aria-pressed', 'false');
            playButton.textContent = 'Play tour';
        }

        function showStep(index) {
            activeIndex = (index + steps.length) % steps.length;
            const step = steps[activeIndex];
            tabs.forEach((tab, tabIndex) => {
                const active = tabIndex === activeIndex;
                tab.classList.toggle('is-active', active);
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
            });
            panels.forEach(panel => {
                panel.hidden = panel.dataset.tourPanel !== step.id;
            });
            kicker.textContent = step.kicker;
            heading.textContent = step.title;
            description.textContent = step.description;
            list.replaceChildren(...step.items.map(text => {
                const item = document.createElement('li');
                item.textContent = text;
                return item;
            }));
            progress.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
        }

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                stopPlayback();
                showStep(index);
            });
            tab.addEventListener('keydown', event => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                event.preventDefault();
                const direction = event.key === 'ArrowRight' ? 1 : -1;
                const nextIndex = (index + direction + steps.length) % steps.length;
                stopPlayback();
                showStep(nextIndex);
                tabs[nextIndex].focus();
            });
        });

        root.querySelector('[data-tour-prev]').addEventListener('click', () => {
            stopPlayback();
            showStep(activeIndex - 1);
        });
        root.querySelector('[data-tour-next]').addEventListener('click', () => {
            stopPlayback();
            showStep(activeIndex + 1);
        });
        playButton.addEventListener('click', () => {
            if (timer) {
                stopPlayback();
                return;
            }
            playButton.setAttribute('aria-pressed', 'true');
            playButton.textContent = 'Pause tour';
            timer = window.setInterval(() => showStep(activeIndex + 1), 5000);
        });
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopPlayback();
        });
        showStep(0);
    }

    const showcaseTrack = document.querySelector('[data-showcase-track]');
    if (showcaseTrack instanceof HTMLElement) {
        const showcaseCards = [...showcaseTrack.querySelectorAll('[data-showcase-card]')];
        const previousButton = document.querySelector('[data-showcase-prev]');
        const nextButton = document.querySelector('[data-showcase-next]');
        const currentCount = document.querySelector('[data-showcase-current]');
        const progressBar = document.querySelector('[data-showcase-progress]');
        let activeCardIndex = -1;
        let showcaseFrame = 0;

        const setActiveCard = index => {
            if (index === activeCardIndex && showcaseCards[index]?.classList.contains('is-active')) return;
            activeCardIndex = index;
            showcaseCards.forEach((card, cardIndex) => {
                card.classList.toggle('is-active', cardIndex === index);
                card.classList.toggle('is-before', cardIndex < index);
                card.classList.toggle('is-after', cardIndex > index);
            });
            if (currentCount) {
                currentCount.textContent = String(index + 1).padStart(2, '0');
            }
            if (progressBar) {
                const progress = showcaseCards.length > 1 ? index / (showcaseCards.length - 1) : 1;
                progressBar.style.transform = `scaleX(${progress})`;
            }
            if (previousButton instanceof HTMLButtonElement) {
                previousButton.disabled = index === 0;
            }
            if (nextButton instanceof HTMLButtonElement) {
                nextButton.disabled = index === showcaseCards.length - 1;
            }
        };

        const updateActiveCard = () => {
            showcaseFrame = 0;
            const trackBounds = showcaseTrack.getBoundingClientRect();
            const trackCenter = trackBounds.left + showcaseTrack.clientWidth / 2;
            let closestIndex = 0;
            let closestDistance = Infinity;

            showcaseCards.forEach((card, index) => {
                const bounds = card.getBoundingClientRect();
                const distance = Math.abs(bounds.left + bounds.width / 2 - trackCenter);
                if (distance < closestDistance) {
                    closestIndex = index;
                    closestDistance = distance;
                }
            });

            setActiveCard(closestIndex);
        };

        const requestShowcaseUpdate = () => {
            if (showcaseFrame) return;
            showcaseFrame = window.requestAnimationFrame(updateActiveCard);
        };

        const scrollToCard = index => {
            const card = showcaseCards[index];
            if (!card) return;
            const trackBounds = showcaseTrack.getBoundingClientRect();
            const cardBounds = card.getBoundingClientRect();
            const left = showcaseTrack.scrollLeft + cardBounds.left - trackBounds.left -
                (showcaseTrack.clientWidth - cardBounds.width) / 2;
            showcaseTrack.scrollTo({
                left,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        };

        showcaseTrack.addEventListener('scroll', requestShowcaseUpdate, { passive: true });
        showcaseTrack.addEventListener('keydown', event => {
            if (event.target !== showcaseTrack) return;
            if (event.key === 'ArrowLeft' && activeCardIndex > 0) {
                event.preventDefault();
                scrollToCard(activeCardIndex - 1);
            } else if (event.key === 'ArrowRight' && activeCardIndex < showcaseCards.length - 1) {
                event.preventDefault();
                scrollToCard(activeCardIndex + 1);
            }
        });
        window.addEventListener('resize', requestShowcaseUpdate);

        if (previousButton instanceof HTMLButtonElement) {
            previousButton.addEventListener('click', () => scrollToCard(activeCardIndex - 1));
        }
        if (nextButton instanceof HTMLButtonElement) {
            nextButton.addEventListener('click', () => scrollToCard(activeCardIndex + 1));
        }

        requestShowcaseUpdate();
    }

    const dialog = document.querySelector('.image-dialog');
    if (dialog instanceof HTMLDialogElement) {
        const image = dialog.querySelector('img');
        const caption = dialog.querySelector('p');
        document.querySelectorAll('.image-trigger[data-image]').forEach(button => {
            button.addEventListener('click', () => {
                const preview = button.querySelector('img');
                image.src = button.dataset.image;
                image.alt = preview.alt;
                caption.textContent = button.dataset.caption || preview.alt;
                dialog.showModal();
            });
        });
        dialog.addEventListener('click', event => {
            if (event.target === dialog) dialog.close();
        });
    }
})();
