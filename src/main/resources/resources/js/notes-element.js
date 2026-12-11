(function (window, document) {
    'use strict';

    const INITIAL_VISIBLE_COUNT = 5;

    // === Detect Kecak/Joget primary color from themed elements ===
    function detectPrimaryColor() {
        const selectors = [
            '#sidebar',
            '.sidebar',
            '.page-header',
            '.navbar',
            '.navbar-header',
            'nav.navbar',
            '.navbar-default .navbar-brand',
            '#header',
            '.header',
            '.main-header',
            '.nav-header',
            '.sidebar-nav',
            '.left-sidebar',
            '#left-panel',
            '.topbar',
            '.top-bar',
            '.btn-primary'
        ];
        for (let i = 0; i < selectors.length; i++) {
            const el = document.querySelector(selectors[i]);
            if (el) {
                const bg = window.getComputedStyle(el).backgroundColor;
                if (
                    bg &&
                    bg !== 'rgba(0, 0, 0, 0)' &&
                    bg !== 'transparent' &&
                    bg !== 'rgb(255, 255, 255)' &&
                    bg !== 'rgb(248, 249, 250)' &&
                    bg !== 'rgb(245, 245, 245)'
                ) {
                    return bg;
                }
            }
        }
        return null;
    }

    function getContrastText(rgbStr) {
        const match = rgbStr.match(/\d+/g);
        if (!match || match.length < 3) return '#fff';
        const r = parseInt(match[0], 10);
        const g = parseInt(match[1], 10);
        const b = parseInt(match[2], 10);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luminance > 0.5 ? '#111' : '#fff';
    }

    function applyPrimaryColor() {
        const color = detectPrimaryColor();
        if (color) {
            const textColor = getContrastText(color);
            const wrappers = document.querySelectorAll('.notes-element-wrapper');
            wrappers.forEach(function (w) {
                w.style.setProperty('--notes-primary-color', color);
                w.style.setProperty('--notes-primary-text', textColor);
            });
        }
    }

    let colorInitialized = false;
    function initPrimaryColor() {
        if (colorInitialized) {
            applyPrimaryColor();
            return;
        }
        colorInitialized = true;

        if (document.readyState === 'complete') {
            applyPrimaryColor();
        } else {
            window.addEventListener('load', applyPrimaryColor);
        }
        setTimeout(applyPrimaryColor, 100);
        setTimeout(applyPrimaryColor, 500);
    }

    function getDateLabel(dateStr) {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return '';

        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        const targetDateStr = d.toDateString();

        if (targetDateStr === today) return 'Today';
        if (targetDateStr === yesterday) return 'Yesterday';

        return d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    function initNotesElement(config) {
        initPrimaryColor();

        const elementId = config.elementId || '';
        const paramName = config.paramName || '';
        const userName = config.userName || '';
        const displayName = config.displayName || '';
        const isMultirow = !!config.isMultirow;
        const isReadOnly = !!config.isReadOnly;
        const initialLimit = config.initialLimit || INITIAL_VISIBLE_COUNT;

        const jsonNotes = Array.isArray(config.initialNotes) ? config.initialNotes : [];
        let showAll = false;
        let quill = null;

        const editor = document.getElementById('notes-editor-' + elementId);
        if (editor) {
            quill = new Quill('#notes-editor-' + elementId, {
                readOnly: isReadOnly,
                modules: {
                    toolbar: '#toolbar-container-' + elementId
                },
                placeholder: 'Write a note...',
                theme: 'snow'
            });

            const buttonAdd = document.getElementById('btn-add-' + elementId);
            if (buttonAdd) {
                buttonAdd.addEventListener('click', function () {
                    const html = quill.root.innerHTML;
                    const text = quill.getText().trim();

                    if (text === '' && quill.getLength() <= 1) {
                        alert("note can't be empty");
                        return;
                    }

                    const uiNote = {
                        id: '',
                        tempId: 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                        name: displayName,
                        username: userName,
                        dateLabel: 'Today',
                        dateStr: new Date().toLocaleString(),
                        notes: html,
                        type: 'note'
                    };
                    jsonNotes.push(uiNote);

                    renderNotes(jsonNotes);
                    updatePayload();
                    quill.setContents([]);
                });
            }

            quill.on('text-change', function () {
                updatePayload();
            });
        }

        function updatePayload() {
            let payloadValue = '';
            let currentNote = null;

            if (quill) {
                const text = quill.getText().trim();
                const html = quill.root.innerHTML;
                const hasImage = quill.root.querySelector('img') !== null;
                const hasContent = (text !== '' || hasImage) && quill.getLength() > 1;

                if (hasContent) {
                    currentNote = {
                        notes: html,
                        type: 'note'
                    };
                }
            }

            if (!isMultirow) {
                const cleaned = jsonNotes.map(function (n) {
                    const copy = Object.assign({}, n);
                    if (copy.tempId && (!copy.id || copy.id === '')) {
                        copy.id = copy.tempId;
                    }
                    delete copy.tempId;
                    return copy;
                });

                if (currentNote) {
                    const singleCopy = Object.assign({}, currentNote);
                    singleCopy.name = displayName;
                    singleCopy.username = userName;
                    singleCopy.dateLabel = 'Today';
                    singleCopy.dateStr = new Date().toLocaleString();
                    cleaned.push(singleCopy);
                }

                payloadValue = JSON.stringify(cleaned);
            } else {
                const pending = jsonNotes
                    .filter(function (n) {
                        return !n.id || n.id === '';
                    })
                    .map(function (n) {
                        return {
                            notes: n.notes,
                            type: n.type || 'note'
                        };
                    });
                if (currentNote) {
                    pending.push(currentNote);
                }
                payloadValue = JSON.stringify(pending);
            }

            const allInputs = document.querySelectorAll('input[type="hidden"][name="' + paramName + '"]');
            allInputs.forEach(function (inp) {
                inp.value = payloadValue;
            });
        }

        function attachBubbleHandlers(item, note) {
            const dBtn = item.querySelector('.bubble-arrow');
            const bDropdown = item.querySelector('.bubble-dropdown');

            if (dBtn && bDropdown) {
                dBtn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    bDropdown.style.display = bDropdown.style.display === 'none' ? 'block' : 'none';
                });
            }

            if (bDropdown) {
                bDropdown.addEventListener('click', function (e) {
                    const action = e.target.dataset.action;
                    if (action === 'delete') {
                        if (!confirm('Delete this note?')) return;
                        const delIndex = jsonNotes.findIndex(function (n) {
                            return n.tempId === note.tempId;
                        });
                        if (delIndex !== -1) {
                            jsonNotes.splice(delIndex, 1);
                        }
                        updatePayload();
                        renderNotes(jsonNotes);
                    } else if (action === 'edit') {
                        const content = item.querySelector('.bubble-content');
                        const editContainer = item.querySelector('.bubble-edit-container');
                        const editEditor = item.querySelector('.bubble-edit-editor');

                        const editQuill = new Quill(editEditor, {
                            theme: 'snow',
                            modules: { toolbar: false }
                        });
                        editQuill.root.innerHTML = note.notes;

                        content.style.display = 'none';
                        editContainer.style.display = 'block';

                        item.querySelector('.bubble-save-btn').addEventListener('click', function () {
                            const editIndex = jsonNotes.findIndex(function (n) {
                                return n.tempId === note.tempId;
                            });
                            if (editIndex !== -1) {
                                jsonNotes[editIndex].notes = editQuill.root.innerHTML;
                            }
                            updatePayload();
                            renderNotes(jsonNotes);
                        });

                        item.querySelector('.bubble-cancel-btn').addEventListener('click', function () {
                            content.style.display = 'block';
                            editContainer.style.display = 'none';
                        });
                    }
                });
            }

            item.querySelectorAll('img').forEach(function (img) {
                img.style.cursor = 'pointer';
                img.addEventListener('click', function () {
                    const overlay = document.createElement('div');
                    overlay.style.cssText =
                        'position:fixed;top:0;left:0;width:100%;height:100%;' +
                        'background:rgba(0,0,0,0.8);z-index:99999;' +
                        'display:flex;align-items:center;justify-content:center;cursor:pointer';

                    const bigImg = document.createElement('img');
                    bigImg.src = img.src;
                    bigImg.style.maxWidth = '90%';
                    bigImg.style.maxHeight = '90%';

                    overlay.appendChild(bigImg);
                    overlay.addEventListener('click', function () {
                        document.body.removeChild(overlay);
                    });
                    document.body.appendChild(overlay);
                });
            });
        }

        function renderNotes(notes) {
            const container = document.getElementById('note-list-' + elementId);
            if (!container) return;
            container.innerHTML = '';

            const reversedNotes = notes.slice().reverse();
            const totalNotes = reversedNotes.length;
            const visibleNotes = showAll ? reversedNotes : reversedNotes.slice(0, initialLimit);

            let lastDate = null;

            visibleNotes.forEach(function (note) {
                const item = document.createElement('div');
                const dateStr = note.dateStr || '';
                let dateLabel = note.dateLabel || '';
                let isSaved;

                if (isMultirow) {
                    isSaved = note.id && note.id !== '';
                } else {
                    isSaved = !note.tempId;
                    if (dateStr) {
                        const d = new Date(dateStr);
                        if (!isNaN(d.getTime())) {
                            dateLabel = getDateLabel(d.toDateString());
                        }
                    }
                }

                const noteDate = dateLabel;
                if (noteDate !== lastDate && noteDate !== '') {
                    lastDate = noteDate;
                    const separator = document.createElement('div');
                    separator.className = 'date-separator';
                    separator.textContent = noteDate;
                    container.appendChild(separator);
                }

                let dropdownHtml = '';
                if (note.username === userName && !isSaved) {
                    dropdownHtml =
                        '<div class="bubble-arrow-menu">' +
                            '<span class="bubble-arrow">&#9662;</span>' +
                            '<div class="bubble-dropdown" style="display:none">' +
                                '<div class="bubble-dropdown-item" data-action="edit">Edit</div>' +
                                '<div class="bubble-dropdown-item" data-action="delete">Delete</div>' +
                            '</div>' +
                        '</div>';
                }

                item.innerHTML =
                    '<div class="note-bubble ' + (note.username === userName ? 'bubble-mine' : 'bubble-others') + '">' +
                        '<div class="bubble-content">' +
                            '<div class="bubble-header">' +
                                '<span class="bubble-name">' + note.name + '</span>' +
                                (isSaved ? '<span class="bubble-date">' + dateStr + '</span>' : '') +
                                (!isSaved
                                    ? '<svg class="icon-pending" title="Unsaved" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
                                          '<circle cx="12" cy="12" r="10"></circle>' +
                                          '<polyline points="12 6 12 12 16 14"></polyline>' +
                                      '</svg>'
                                    : '') +
                            '</div>' +
                            '<div class="bubble-body-row">' +
                                dropdownHtml +
                                '<div class="bubble-body">' + note.notes + '</div>' +
                            '</div>' +
                        '</div>' +
                        '<div class="bubble-edit-container" style="display:none">' +
                            '<div class="bubble-edit-editor"></div>' +
                            '<button type="button" class="bubble-save-btn">Save</button>' +
                            '<button type="button" class="bubble-cancel-btn">Cancel</button>' +
                        '</div>' +
                    '</div>';

                container.appendChild(item);
                attachBubbleHandlers(item, note);
            });

            if (totalNotes > initialLimit) {
                const loadMoreContainer = document.createElement('div');
                loadMoreContainer.className = 'notes-load-more-container';

                const toggleBtn = document.createElement('button');
                toggleBtn.type = 'button';
                toggleBtn.className = 'notes-load-more-btn';

                if (!showAll) {
                    const remainingCount = totalNotes - initialLimit;
                    toggleBtn.textContent = 'Load More (' + remainingCount + ' more)';
                    toggleBtn.addEventListener('click', function () {
                        showAll = true;
                        renderNotes(jsonNotes);
                    });
                } else {
                    toggleBtn.textContent = 'Show Less';
                    toggleBtn.addEventListener('click', function () {
                        showAll = false;
                        renderNotes(jsonNotes);
                    });
                }

                loadMoreContainer.appendChild(toggleBtn);
                container.appendChild(loadMoreContainer);
            }
        }

        renderNotes(jsonNotes);

        // --- Control Field Visibility Logic ---
        const controlFields = config.controlFields || [];
        const isFormBuilder = window.location.href.indexOf('/form/builder/') !== -1;

        if (controlFields && controlFields.length > 0 && !isFormBuilder && typeof window.jQuery !== 'undefined') {
            const $ = window.jQuery;
            const $targetElement = $('[name="' + paramName + '"]').closest('.form-cell, .subform-cell');

            const checkVisibility = function () {
                let isVisible = true;
                $.each(controlFields, function (index, rule) {
                    const targetField = window.FormUtil ? FormUtil.getField(rule.fieldId) : $('[name=' + rule.fieldId + ']');
                    if (targetField.length > 0) {
                        let targetValue = '';
                        if (targetField.is(':checkbox, :radio')) {
                            const checkedVals = [];
                            targetField.filter(':checked').each(function () {
                                checkedVals.push($(this).val());
                            });
                            targetValue = checkedVals.join(';');
                        } else {
                            targetValue = targetField.val() || '';
                        }

                        let match = false;
                        const ruleValue = rule.fieldValue || '';
                        const ruleValues = ruleValue.split(';');
                        const targetValues = targetValue.split(';');

                        $.each(targetValues, function (i, tVal) {
                            if ($.inArray(tVal, ruleValues) !== -1) {
                                match = true;
                                return false;
                            }
                        });

                        if (ruleValue === '' && targetValue === '') {
                            match = true;
                        }

                        if (rule.reverseValue === 'true' || rule.reverseValue === true) {
                            match = !match;
                        }

                        if (!match) {
                            isVisible = false;
                            return false;
                        }
                    }
                });

                if (isVisible) {
                    $targetElement.show();
                    $targetElement.removeClass('section-visibility-hidden');
                    $targetElement.find('input, select, textarea, button, div[contenteditable]').prop('disabled', false);
                } else {
                    $targetElement.hide();
                    $targetElement.addClass('section-visibility-hidden');
                    $targetElement.find('input, select, textarea, button, div[contenteditable]').prop('disabled', true);
                }
            };

            $.each(controlFields, function (index, rule) {
                const targetField = window.FormUtil ? FormUtil.getField(rule.fieldId) : $('[name=' + rule.fieldId + ']');
                if (targetField.length > 0) {
                    targetField.on('change', checkVisibility);
                }
            });

            checkVisibility();
        }
    }

    window.KecakNotes = {
        init: initNotesElement
    };
})(window, document);
