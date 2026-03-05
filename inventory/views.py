import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import ReferenceImage


@csrf_exempt
def product_reference_images(request, product_id):
    # GET: list images for a product
    if request.method == "GET":
        images = ReferenceImage.objects.filter(product_id=product_id).order_by("-is_primary", "-created_at")
        data = []
        for img in images:
            data.append({
                "image_id": str(img.image_id),
                "product_id": str(img.product_id),
                "image_path": img.image_path,
                "is_primary": img.is_primary,
                "created_at": img.created_at.isoformat(),
                "created_by": str(img.created_by) if img.created_by else None,
            })
        return JsonResponse(data, safe=False)

    # POST: create a reference image row (for now: JSON body, not real file upload yet)
    if request.method == "POST":
        try:
            body = json.loads(request.body.decode("utf-8"))
        except Exception:
            return JsonResponse({"error": "Invalid JSON body"}, status=400)

        image_path = body.get("image_path")
        created_by = body.get("created_by")

        # Accept empty created_by safely
        if created_by in ["", None]:
            created_by = None

        if not image_path:
            return JsonResponse({"error": "image_path is required"}, status=400)

        # first image becomes primary
        make_primary = not ReferenceImage.objects.filter(product_id=product_id).exists()

        img = ReferenceImage.objects.create(
            product_id=product_id,
            image_path=image_path,
            is_primary=make_primary,
            created_by=created_by
        )

        return JsonResponse({
            "image_id": str(img.image_id),
            "product_id": str(img.product_id),
            "image_path": img.image_path,
            "is_primary": img.is_primary,
            "created_at": img.created_at.isoformat(),
            "created_by": str(img.created_by) if img.created_by else None,
        }, status=201)

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
def reference_image_delete(request, image_id):
    # DELETE: delete an image row
    if request.method != "DELETE":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        img = ReferenceImage.objects.get(image_id=image_id)
    except ReferenceImage.DoesNotExist:
        return JsonResponse({"error": "Not found"}, status=404)

    product_id = img.product_id
    was_primary = img.is_primary
    img.delete()

    # if primary deleted, pick another as primary
    if was_primary:
        new_primary = ReferenceImage.objects.filter(product_id=product_id).order_by("-created_at").first()
        if new_primary:
            new_primary.is_primary = True
            new_primary.save(update_fields=["is_primary"])

    return JsonResponse({"deleted": True})


@csrf_exempt
def reference_image_set_primary(request, image_id):
    # POST: make one image primary
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        img = ReferenceImage.objects.get(image_id=image_id)
    except ReferenceImage.DoesNotExist:
        return JsonResponse({"error": "Not found"}, status=404)

    # Set all images of the same product to not primary
    ReferenceImage.objects.filter(product_id=img.product_id).update(is_primary=False)

    # Set selected image to primary
    img.is_primary = True
    img.save(update_fields=["is_primary"])

    return JsonResponse({"set_primary": True, "image_id": str(img.image_id)})
