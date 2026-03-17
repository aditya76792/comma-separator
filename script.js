document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const inputText = document.getElementById('input-text');
    const outputText = document.getElementById('output-text');
    const inputCount = document.getElementById('input-count');
    const outputCount = document.getElementById('output-count');
    
    // Buttons
    const toCommaBtn = document.getElementById('to-comma-btn');
    const toListBtn = document.getElementById('to-list-btn');
    const clearBtn = document.getElementById('clear-btn');
    const pasteBtn = document.getElementById('paste-btn');
    const copyBtn = document.getElementById('copy-btn');
    
    // Options
    const optRemoveDuplicates = document.getElementById('remove-duplicates');
    const optAddQuotes = document.getElementById('add-quotes');
    const optRemoveSpaces = document.getElementById('remove-spaces');
    const customSeparator = document.getElementById('custom-separator');
    
    // Toast
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Live update toggle (Optional: could run conversion on input, but buttons are clearer)
    // For now, let's keep it explicit via buttons to handle large datasets better

    function updateCounts() {
        // Calculate input items based on lines or commas
        let inLines = inputText.value.split(/\n|,/).filter(item => item.trim() !== '');
        inputCount.textContent = `${inLines.length} item${inLines.length !== 1 ? 's' : ''}`;
        if (inLines.length > 0) inputCount.classList.add('active');
        else inputCount.classList.remove('active');

        // Calculate output items based on lines or separator
        let sep = customSeparator.value || ',';
        // Simple regex escape for separator
        let escSep = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        let regex = new RegExp(`\\n|${escSep}`);
        
        let outLines = outputText.value.split(regex).filter(item => item.trim() !== '');
        outputCount.textContent = `${outLines.length} item${outLines.length !== 1 ? 's' : ''}`;
        if (outLines.length > 0) outputCount.classList.add('active');
        else outputCount.classList.remove('active');
    }

    // Input events
    inputText.addEventListener('input', updateCounts);

    // Core Logic: Convert List to Comma Separated
    function convertToComma() {
        if (!inputText.value.trim()) return;

        let rawText = inputText.value;
        // Split by newlines. If already comma separated, optionally split by commas too, but let's stick to newlines for List->Comma
        let items = rawText.split('\n');

        processAndOutput(items, customSeparator.value || ',');
    }

    // Core Logic: Convert Comma Separated to List
    function convertToList() {
        if (!inputText.value.trim()) return;

        let rawText = inputText.value;
        let sep = customSeparator.value || ',';
        
        // Split by the separator
        let items = rawText.split(sep);

        processAndOutput(items, '\n');
    }

    function processAndOutput(items, joinChar) {
        // 1. Trim Spaces
        if (optRemoveSpaces.checked) {
            items = items.map(item => item.trim());
        }

        // 2. Remove Empty
        items = items.filter(item => item !== '');

        // 3. Remove Duplicates
        if (optRemoveDuplicates.checked) {
            items = [...new Set(items)];
        }

        // 4. Add Quotes
        if (optAddQuotes.checked) {
            items = items.map(item => `'${item}'`);
        }

        // Final Join
        let result = items.join(joinChar);
        
        // For visual, if converting to comma, maybe add space after comma if not already there in custom separator
        // But trust the custom separator field as exact string.
        
        outputText.value = result;
        updateCounts();
        
        // Add minimal animation to output panel
        const panel = outputText.closest('.panel');
        panel.style.transform = 'scale(1.02)';
        panel.style.borderColor = 'var(--accent-primary)';
        setTimeout(() => {
            panel.style.transform = 'scale(1)';
            panel.style.borderColor = '';
        }, 200);
    }

    // Event Listeners
    toCommaBtn.addEventListener('click', convertToComma);
    toListBtn.addEventListener('click', convertToList);
    
    // Auto-recalculate if options change and output is not empty
    [optRemoveDuplicates, optAddQuotes, optRemoveSpaces, customSeparator].forEach(opt => {
        opt.addEventListener('change', () => {
            if (outputText.value) {
                // Determine which conversion was last used based on the current output format.
                // A simpler way: if the output contains the custom separator, run toComma, else toList
                if (outputText.value.includes('\n') && !outputText.value.includes(customSeparator.value)) {
                    convertToList();
                } else {
                    convertToComma();
                }
            }
        });
    });

    // Utility: Clear
    clearBtn.addEventListener('click', () => {
        inputText.value = '';
        outputText.value = '';
        updateCounts();
        inputText.focus();
    });

    // Utility: Paste
    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            inputText.value = text;
            updateCounts();
        } catch (err) {
            showToast('Unable to read clipboard', false);
        }
    });

    // Utility: Copy
    copyBtn.addEventListener('click', async () => {
        if (!outputText.value) {
            showToast('Nothing to copy!', false);
            return;
        }
        
        try {
            await navigator.clipboard.writeText(outputText.value);
            showToast('Copied to clipboard!', true);
            
            // Visual feedback on button
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="ph ph-check"></i> Copied!';
            copyBtn.classList.replace('btn-success', 'btn-primary');
            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
                copyBtn.classList.replace('btn-primary', 'btn-success');
            }, 2000);
        } catch (err) {
            showToast('Failed to copy', false);
            // Fallback for older browsers
            outputText.select();
            document.execCommand('copy');
            window.getSelection().removeAllRanges();
            showToast('Copied to clipboard!', true);
        }
    });

    // Toast function
    let toastTimeout;
    function showToast(message, isSuccess = true) {
        toastMessage.textContent = message;
        
        const icon = toast.querySelector('i');
        if (isSuccess) {
            toast.style.background = 'rgba(16, 185, 129, 0.9)';
            toast.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3), 0 0 20px rgba(16, 185, 129, 0.4)';
            icon.className = 'ph ph-check-circle';
        } else {
            toast.style.background = 'rgba(239, 68, 68, 0.9)';
            toast.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3), 0 0 20px rgba(239, 68, 68, 0.4)';
            icon.className = 'ph ph-warning-circle';
        }
        
        toast.classList.add('show');
        
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Initial count
    updateCounts();
});
