<div class="form-cell<#if !(element.properties.label!"")?has_content> notes-no-label</#if>" ${elementMetaData!}>
    <#if (element.properties.label!"")?has_content>
        <label class="label">${element.properties.label!} <span class="form-cell-validator">${decoration}</span></label>
    </#if>

    <#assign elementId = elementParamName! + "_" + element.properties.elementUniqueKey >

    <#if error??>
        <span class="form-error-message">${error}</span>
    </#if>

    <div class="form-cell-value notes-element-wrapper">
        <input type="hidden" name="${elementParamName!}" id="${elementId!}" value="">

        <#if isReadOnlyLabel!false>
            <div id="note-list-${elementId!}" class="note-list-container"></div>
        <#else>
            <div class="editor-row-container">
                <div class="notes-editor-wrapper">
                    <div id="toolbar-container-${elementId!}" class="notes-toolbar">
                        <span class="ql-formats">
                            <select class="ql-font"></select>
                            <select class="ql-header">
                                <option value="1">Heading 1</option>
                                <option value="2">Heading 2</option>
                                <option selected>Normal</option>
                            </select>
                        </span>
                        <span class="ql-formats">
                            <button class="ql-bold"></button>
                            <button class="ql-italic"></button>
                            <button class="ql-underline"></button>
                            <button class="ql-strike"></button>
                        </span>
                        <span class="ql-formats">
                            <select class="ql-color"></select>
                            <select class="ql-background"></select>
                        </span>
                        <span class="ql-formats">
                            <button class="ql-list" value="ordered"></button>
                            <button class="ql-list" value="bullet"></button>
                            <button class="ql-indent" value="-1"></button>
                            <button class="ql-indent" value="+1"></button>
                        </span>
                        <#--  <span class="ql-formats">
                            <button class="ql-direction" value="rtl"></button>
                            <select class="ql-align"></select>
                        </span>  -->
                        <span class="ql-formats">
                            <button class="ql-link"></button>
                            <button class="ql-image"></button>
                        </span>
                        <span class="ql-formats">
                            <button class="ql-clean"></button>
                        </span>
                    </div>
                    <div id="notes-editor-${elementId!}" class="notes-editor-area"></div>
                </div>
                <#if !(isReadOnly!false)>
                    <button type="button" id="btn-add-${elementId!}" class="save-note-btn" title="Save Note">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                            <polyline points="17 21 17 13 7 13 7 21"></polyline>
                            <polyline points="7 3 7 8 15 8"></polyline>
                        </svg>
                    </button>
                </#if>
            </div>
            <div id="note-list-${elementId!}" class="note-list-container"></div>
        </#if>
    </div>
</div>

<link rel="stylesheet" href="${request.contextPath}/plugin/${className}/node_modules/quill/dist/quill.snow.css" />
<link rel="stylesheet" href="${request.contextPath}/plugin/${className}/css/notes-element.css" />
<script src="${request.contextPath}/plugin/${className}/node_modules/quill/dist/quill.js"></script>
<script src="${request.contextPath}/plugin/${className}/js/notes-element.js"></script>
<script type="text/javascript">
    window.KecakNotes.init({
        elementId: '${elementId!?js_string}',
        paramName: '${elementParamName!?js_string}',
        userName: '${userName!?js_string}',
        displayName: '${name!?js_string}',
        isMultirow: ${isMultirow?c},
        primaryKey: '${primaryKey!?js_string}',
        isReadOnly: ${(isReadOnly!false)?c},
        initialNotes: ${value!'[]'},
        controlFields: ${controlFieldJson!'[]'}
    });
</script>
