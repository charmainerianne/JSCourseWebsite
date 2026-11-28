const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageSize = 5 * 1024 * 1024;

function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0] ?? "").join("").toUpperCase() || "?";
}

function googlePhoto(value) {
    if (typeof value !== "string") return null;
    try {
        const url = new URL(value);
        return url.protocol === "https:" ? url.href : null;
    } catch {
        return null;
    }
}

async function preparePhoto(file) {
    if (!imageTypes.includes(file.type) || file.size > maxImageSize) {
        throw new Error("Choose a JPG, PNG, or WebP up to 5 MB.");
    }
    let bitmap;
    try {
        bitmap = await createImageBitmap(file);
        const crop = Math.min(bitmap.width, bitmap.height);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 256;
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, 256, 256);
        context.drawImage(bitmap, (bitmap.width - crop) / 2, (bitmap.height - crop) / 2, crop, crop, 0, 0, 256, 256);
        return await new Promise((resolve, reject) => {
            canvas.toBlob(blob => blob ? resolve(blob) : reject(), "image/jpeg", .85);
        });
    } catch {
        throw new Error("Could not read that photo. Try another image.");
    } finally {
        bitmap?.close();
    }
}

export function initProfileEditor(service, onSaved) {
    const get = id => document.getElementById(id);
    const avatars = [get("profileAvatar"), get("headerProfileAvatar")];
    const edit = get("editProfileBtn");
    const camera = get("changeProfilePhoto");
    const form = get("editProfileForm");
    const nameInput = get("profileDisplayName");
    const photoInput = get("profilePhoto");
    const submit = form.querySelector('[type="submit"]');
    const cancel = get("cancelProfileEdit");
    const status = get("profileEditStatus");
    let learner;
    let photo;
    let objectUrl;
    let photoVersion = 0;

    function renderAvatars() {
        for (const avatar of avatars) {
            avatar.textContent = initials(learner?.fullName ?? "Guest Learner");
            if (photo) {
                const img = document.createElement("img");
                img.alt = "";
                img.referrerPolicy = "no-referrer";
                img.onerror = () => img.remove();
                img.src = photo;
                avatar.append(img);
            }
        }
    }

    function setEditing(open) {
        form.hidden = !open;
        edit.setAttribute("aria-expanded", String(open));
        if (open) {
            nameInput.value = learner.fullName;
            nameInput.focus();
        } else {
            photoInput.value = "";
        }
    }

    edit.onclick = () => {
        if (submit.disabled) return;
        status.textContent = "";
        setEditing(form.hidden);
    };
    camera.onclick = () => {
        if (!submit.disabled) photoInput.click();
    };
    photoInput.onchange = () => {
        if (!photoInput.files.length || !learner || learner.isGuest) return;
        if (form.hidden) setEditing(true);
        status.textContent = "Photo selected. Click Save profile to apply it.";
    };
    cancel.onclick = () => {
        status.textContent = "";
        setEditing(false);
        edit.focus();
    };

    form.onsubmit = async event => {
        event.preventDefault();
        if (!learner || learner.isGuest || submit.disabled) return;
        const userId = learner.id;
        const fullName = nameInput.value.trim();
        if (!fullName) {
            status.textContent = "Enter a display name.";
            nameInput.focus();
            return;
        }

        submit.disabled = true;
        cancel.disabled = true;
        status.textContent = "Saving your profile…";
        try {
            const file = photoInput.files[0];
            const image = file ? await preparePhoto(file) : null;
            if (learner?.id !== userId) return;
            await service.updateLearnerProfile({ userId, fullName, image });
            if (learner?.id !== userId) return;
            setEditing(false);
            status.textContent = "Profile saved.";
            edit.focus();
            await onSaved();
        } catch (error) {
            if (learner?.id !== userId) return;
            status.textContent = error.message || "Could not save your profile. Try again.";
        } finally {
            if (learner?.id === userId) {
                submit.disabled = false;
                cancel.disabled = false;
            }
        }
    };

    return next => {
        const accountChanged = learner?.id !== next.id;
        const photoChanged = accountChanged || learner?.avatarPath !== next.avatarPath || learner?.providerAvatar !== next.providerAvatar;
        learner = next;
        edit.hidden = next.isGuest;
        camera.hidden = next.isGuest;
        if (accountChanged) {
            setEditing(false);
            submit.disabled = false;
            cancel.disabled = false;
            status.textContent = "";
        }
        if (!photoChanged) {
            renderAvatars();
            return;
        }

        const version = ++photoVersion;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = null;
        photo = next.isGuest ? null : googlePhoto(next.providerAvatar);
        renderAvatars();
        if (!next.isGuest && next.avatarPath) {
            service.loadProfileAvatar(next.id, next.avatarPath).then(blob => {
                if (!blob || photoVersion !== version) return;
                objectUrl = URL.createObjectURL(blob);
                photo = objectUrl;
                renderAvatars();
            }).catch(() => {});
        }
    };
}
