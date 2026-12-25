#include <init.c>
#include <getargs.c>
#include <getargsfast.c>
#include <int_ops.c>
#include <float_ops.c>
#include <str_ops.c>
#include <bytes_ops.c>
#include <list_ops.c>
#include <dict_ops.c>
#include <set_ops.c>
#include <tuple_ops.c>
#include <exc_ops.c>
#include <misc_ops.c>
#include <locks.c>
#include <generic_ops.c>
#include <pythonsupport.c>
#include <function_wrapper.c>
#include "__native.h"
#include "__native_internal.h"

static int
S_init(PyObject *self, PyObject *args, PyObject *kwds)
{
    return 0;
}
static int
S_traverse(tiny___SObject *self, visitproc visit, void *arg)
{
    if (CPyTagged_CheckLong(self->_capital)) {
        Py_VISIT(CPyTagged_LongAsObject(self->_capital));
    }
    int rv = 0;
    return rv;
}

static int32_t CPyDef_S_clear(PyObject *cpy_r_self)
{
    tiny___SObject *self = (tiny___SObject *)cpy_r_self;
    if (CPyTagged_CheckLong(self->_capital)) {
        CPyTagged __tmp = self->_capital;
        self->_capital = CPY_INT_TAG;
        Py_XDECREF(CPyTagged_LongAsObject(__tmp));
    }
    return 0;
}

static int32_t CPyDef_S_clear_on_completion(PyObject *cpy_r_self)
{
    tiny___SObject *self = (tiny___SObject *)cpy_r_self;
    if (CPyTagged_CheckLong(self->_capital)) {
        CPyTagged __tmp = self->_capital;
        self->_capital = CPY_INT_TAG;
        Py_XDECREF(CPyTagged_LongAsObject(__tmp));
    }
    return 0;
}

static void
S_dealloc(tiny___SObject *self)
{
    PyObject_GC_UnTrack(self);
    CPy_TRASHCAN_BEGIN(self, S_dealloc)
    CPyDef_S_clear((PyObject *)self);
    Py_TYPE(self)->tp_free((PyObject *)self);
    CPy_TRASHCAN_END(self)
    done: ;
}

PyObject *CPyDef___mypyc__S_setup(PyObject *cpy_r_type);
PyObject *CPyDef_S(void);

static PyObject *
S_new(PyTypeObject *type, PyObject *args, PyObject *kwds)
{
    if (type != CPyType_S) {
        PyErr_SetString(PyExc_TypeError, "interpreted classes cannot inherit from compiled");
        return NULL;
    }
    PyObject *self = CPyDef___mypyc__S_setup((PyObject*)type);
    if (self == NULL)
        return NULL;
    PyObject *ret = CPyPy_S_____init__(self, args, kwds);
    if (ret == NULL) {
            Py_DECREF(self);
            return NULL;
    }
    Py_DECREF(ret);
    return self;
}

static PyObject *
S_vectorcall(PyObject *type, PyObject *const *args, size_t nargs, PyObject *kwnames)
{
    static const char * const kwlist[] = {0};
    static CPyArg_Parser parser = {":__init__", kwlist, 0};
    if (!CPyArg_ParseStackAndKeywordsNoArgs(args, PyVectorcall_NARGS(nargs), kwnames, &parser)) {
        return NULL;
    }
    PyObject *retval = CPyDef_S();
    return retval;
fail: ;
    CPy_AddTraceback("tiny.py", "__init__", 3, CPyStatic_globals);
    return NULL;
}

static CPyVTableItem S_vtable[1];
static bool
CPyDef_S_trait_vtable_setup(void)
{
    CPyVTableItem S_vtable_scratch[] = {
        (CPyVTableItem)CPyDef_S_____init__,
    };
    memcpy(S_vtable, S_vtable_scratch, sizeof(S_vtable));
    return 1;
}

static bool
CPyDef_S_coroutine_setup(PyObject *type)
{
    return 1;
}

static PyObject *
S_get_capital(tiny___SObject *self, void *closure);
static int
S_set_capital(tiny___SObject *self, PyObject *value, void *closure);

static PyGetSetDef S_getseters[] = {
    {"capital",
     (getter)S_get_capital, (setter)S_set_capital,
     NULL, NULL},
    {NULL}  /* Sentinel */
};

static PyMethodDef S_methods[] = {
    {"__internal_mypyc_setup", (PyCFunction)CPyDef___mypyc__S_setup, METH_O, NULL},
    {"__init__",
     (PyCFunction)CPyPy_S_____init__,
     METH_FASTCALL | METH_KEYWORDS, PyDoc_STR("__init__($self)\n--\n\n")},
    {"__setstate__", (PyCFunction)CPyPickle_SetState, METH_O, NULL},
    {"__getstate__", (PyCFunction)CPyPickle_GetState, METH_NOARGS, NULL},
    {NULL}  /* Sentinel */
};

static PyTypeObject CPyType_S_template_ = {
    PyVarObject_HEAD_INIT(NULL, 0)
    .tp_name = "S",
    .tp_new = S_new,
    .tp_dealloc = (destructor)S_dealloc,
    .tp_traverse = (traverseproc)S_traverse,
    .tp_clear = (inquiry)CPyDef_S_clear,
    .tp_getset = S_getseters,
    .tp_methods = S_methods,
    .tp_init = S_init,
    .tp_basicsize = sizeof(tiny___SObject),
    .tp_vectorcall = S_vectorcall,
    .tp_flags = Py_TPFLAGS_DEFAULT | Py_TPFLAGS_HEAPTYPE | Py_TPFLAGS_BASETYPE | Py_TPFLAGS_HAVE_GC,
    .tp_doc = PyDoc_STR("S()\n--\n\n"),
};
static PyTypeObject *CPyType_S_template = &CPyType_S_template_;

PyObject *CPyDef___mypyc__S_setup(PyObject *cpy_r_type)
{
    PyTypeObject *type = (PyTypeObject*)cpy_r_type;
    tiny___SObject *self;
    self = (tiny___SObject *)type->tp_alloc(type, 0);
    if (self == NULL)
        return NULL;
    self->vtable = S_vtable;
    self->_capital = CPY_INT_TAG;
    return (PyObject *)self;
}

PyObject *CPyDef_S(void)
{
    PyObject *self = CPyDef___mypyc__S_setup((PyObject *)CPyType_S);
    if (self == NULL)
        return NULL;
    char res = CPyDef_S_____init__(self);
    if (res == 2) {
        Py_DECREF(self);
        return NULL;
    }
    return self;
}

static PyObject *
S_get_capital(tiny___SObject *self, void *closure)
{
    if (unlikely(self->_capital == CPY_INT_TAG)) {
        PyErr_SetString(PyExc_AttributeError,
            "attribute 'capital' of 'S' undefined");
        return NULL;
    }
    CPyTagged_INCREF(self->_capital);
    PyObject *retval = CPyTagged_StealAsObject(self->_capital);
    return retval;
}

static int
S_set_capital(tiny___SObject *self, PyObject *value, void *closure)
{
    if (value == NULL) {
        PyErr_SetString(PyExc_AttributeError,
            "'S' object attribute 'capital' cannot be deleted");
        return -1;
    }
    CPyTagged tmp;
    if (likely(PyLong_Check(value)))
        tmp = CPyTagged_BorrowFromObject(value);
    else {
        CPy_TypeError("int", value); return -1;
    }
    CPyTagged_INCREF(tmp);
    if (self->_capital != CPY_INT_TAG) {
        CPyTagged_DECREF(self->_capital);
    }
    self->_capital = tmp;
    return 0;
}
static PyMethodDef module_methods[] = {
    {"a", (PyCFunction)CPyPy_a, METH_FASTCALL | METH_KEYWORDS, PyDoc_STR("a(days)\n--\n\n") /* docstring */},
    {"b", (PyCFunction)CPyPy_b, METH_FASTCALL | METH_KEYWORDS, PyDoc_STR("b(days)\n--\n\n") /* docstring */},
    {NULL, NULL, 0, NULL}
};

static int CPyExec_tiny__impl(PyObject *module)
{
    if (intern_strings() < 0)
        return -1;
    PyObject* modname = NULL;
    modname = PyObject_GetAttrString((PyObject *)CPyModule_tiny__internal, "__name__");
    CPyStatic_globals = PyModule_GetDict(CPyModule_tiny__internal);
    if (unlikely(CPyStatic_globals == NULL))
        goto fail;
    if (CPyGlobalsInit() < 0)
        goto fail;
    char result = CPyDef___top_level__();
    if (result == 2)
        goto fail;
    Py_DECREF(modname);
    return 0;
    fail:
    Py_CLEAR(CPyModule_tiny__internal);
    Py_CLEAR(modname);
    Py_CLEAR(CPyType_S);
    return -1;
}
int CPyExec_tiny(PyObject *module)
{
    return CPyImport_Exec(module, CPyExec_tiny__impl, &CPyImportState_tiny, &CPyModule_tiny);
}
static struct PyModuleDef module = {
    PyModuleDef_HEAD_INIT,
    "tiny",
    NULL, /* docstring */
    0,       /* size of per-interpreter state of the module */
    module_methods,
    NULL,
};

PyMODINIT_FUNC PyInit_tiny(void)
{
    PyObject* modname = NULL;
    PyObject *initializing_spec = NULL;
    if (CPyModule_tiny__internal) {
        Py_INCREF(CPyModule_tiny__internal);
        return CPyModule_tiny__internal;
    }
    CPyModule_tiny__internal = PyModule_Create(&module);
    if (unlikely(CPyModule_tiny__internal == NULL))
        goto fail;
    modname = PyUnicode_FromString("tiny");
    if (modname == NULL) CPyError_OutOfMemory();
    int rv = 0;
    PyObject *shared_lib_file = PyUnicode_FromString("tiny.cpython-312-x86_64-linux-gnu.so");
    if (shared_lib_file == NULL) CPyError_OutOfMemory();
    PyObject *ext_suffix = PyUnicode_FromString(".cpython-312-x86_64-linux-gnu.so");
    if (ext_suffix == NULL) CPyError_OutOfMemory();
    Py_ssize_t is_pkg = 0;
    rv = CPyImport_SetDunderAttrs(CPyModule_tiny__internal, modname, shared_lib_file, ext_suffix, is_pkg);
    Py_DECREF(ext_suffix);
    Py_DECREF(shared_lib_file);
    if (rv < 0) goto fail;
    initializing_spec = CPyImport_BeginInitializing(CPyModule_tiny__internal);
    if (initializing_spec == NULL)
        goto fail;
    if (PyObject_SetItem(PyImport_GetModuleDict(), modname, CPyModule_tiny__internal) < 0)
        goto fail;
    Py_CLEAR(modname);
    if (CPyExec_tiny(CPyModule_tiny__internal) != 0)
        goto fail;
    rv = CPyImport_EndInitializing(initializing_spec);
    initializing_spec = NULL;
    if (rv < 0)
        goto fail;
    return CPyModule_tiny__internal;
    fail:
    {
            PyObject *exc_type, *exc_val, *exc_tb;
            PyErr_Fetch(&exc_type, &exc_val, &exc_tb);
            if (modname == NULL) {
                    modname = PyUnicode_FromString("tiny");
                    if (modname == NULL) CPyError_OutOfMemory();
            }
            PyObject_DelItem(PyImport_GetModuleDict(), modname);
            PyErr_Clear();
            Py_DECREF(modname);
            if (initializing_spec != NULL) {
                    CPyImport_EndInitializing(initializing_spec);
                    PyErr_Clear();
            }
            Py_CLEAR(CPyModule_tiny__internal);
            PyErr_Restore(exc_type, exc_val, exc_tb);
    }
    return NULL;
}

char CPyDef_S_____init__(PyObject *cpy_r_self) {
    ((tiny___SObject *)cpy_r_self)->_capital = 24;
    return 1;
}

PyObject *CPyPy_S_____init__(PyObject *self, PyObject *args, PyObject *kw) {
    PyObject *obj_self = self;
    static const char * const kwlist[] = {0};
    if (!CPyArg_ParseTupleAndKeywords(args, kw, "", "__init__", kwlist)) {
        return NULL;
    }
    PyObject *arg_self;
    if (likely(Py_TYPE(obj_self) == CPyType_S))
        arg_self = obj_self;
    else {
        CPy_TypeError("tiny.S", obj_self); 
        goto fail;
    }
    char retval = CPyDef_S_____init__(arg_self);
    if (retval == 2) {
        return NULL;
    }
    PyObject *retbox = Py_None;
    CPy_INCREF(retbox);
    return retbox;
fail: ;
    CPy_AddTraceback("tiny.py", "__init__", 3, CPyStatic_globals);
    return NULL;
}

tuple_T2OO CPyDef_a(CPyTagged cpy_r_days) {
    PyObject *cpy_r_r0;
    PyObject *cpy_r_r1;
    CPyPtr cpy_r_r2;
    CPyPtr cpy_r_r3;
    PyObject *cpy_r_r4;
    PyObject *cpy_r_r5;
    PyObject *cpy_r_r6;
    CPyPtr cpy_r_r7;
    CPyPtr cpy_r_r8;
    PyObject *cpy_r_r9;
    tuple_T2OO cpy_r_r10;
    PyObject *cpy_r_r11;
    CPyTagged cpy_r_r12;
    int64_t cpy_r_r13;
    char cpy_r_r14;
    int64_t cpy_r_r15;
    char cpy_r_r16;
    char cpy_r_r17;
    char cpy_r_r18;
    CPyTagged cpy_r_day;
    CPyTagged cpy_r_r19;
    CPyTagged cpy_r_r20;
    char cpy_r_r21;
    CPyTagged cpy_r_r22;
    int64_t cpy_r_r23;
    char cpy_r_r24;
    int64_t cpy_r_r25;
    char cpy_r_r26;
    char cpy_r_r27;
    char cpy_r_r28;
    char cpy_r_r29;
    char cpy_r_r30;
    tuple_T3IIC cpy_r_r31;
    PyObject *cpy_r_r32;
    PyObject *cpy_r_r33;
    char cpy_r_r34;
    CPyTagged cpy_r_r35;
    PyObject *cpy_r_r36;
    PyObject *cpy_r_r37;
    PyObject *cpy_r_r38;
    PyObject *cpy_r_r39;
    PyObject **cpy_r_r41;
    PyObject *cpy_r_r42;
    tuple_T2II cpy_r_r43;
    PyObject *cpy_r_r44;
    PyObject *cpy_r_r45;
    PyObject *cpy_r_r46;
    CPyTagged cpy_r_r47;
    CPyTagged cpy_r_r48;
    int64_t cpy_r_r49;
    char cpy_r_r50;
    int64_t cpy_r_r51;
    char cpy_r_r52;
    char cpy_r_r53;
    char cpy_r_r54;
    CPyTagged cpy_r_i;
    PyObject *cpy_r_r55;
    PyObject *cpy_r_r56;
    PyObject *cpy_r_r57;
    PyObject *cpy_r_r58;
    PyObject *cpy_r_r59;
    PyObject *cpy_r_r60;
    char cpy_r_r61;
    tuple_T3IIC cpy_r_r62;
    PyObject *cpy_r_r63;
    PyObject *cpy_r_r64;
    PyObject *cpy_r_r65;
    PyObject *cpy_r_r66;
    char cpy_r_r67;
    CPyTagged cpy_r_r68;
    char cpy_r_r69;
    tuple_T2OO cpy_r_r70;
    cpy_r_r0 = PyList_New(1);
    if (unlikely(cpy_r_r0 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 6, CPyStatic_globals);
        goto CPyL36;
    }
    cpy_r_r1 = Py_None;
    cpy_r_r2 = (CPyPtr)((CPyPtr)cpy_r_r0 + offsetof(PyListObject, ob_item));
    cpy_r_r3 = *(CPyPtr *)cpy_r_r2;
    *(PyObject * *)cpy_r_r3 = cpy_r_r1;
    cpy_r_r4 = CPySequence_Multiply(cpy_r_r0, cpy_r_days);
    CPy_DECREF_NO_IMM(cpy_r_r0);
    if (unlikely(cpy_r_r4 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 6, CPyStatic_globals);
        goto CPyL36;
    }
    cpy_r_r5 = PyList_New(1);
    if (unlikely(cpy_r_r5 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 6, CPyStatic_globals);
        goto CPyL37;
    }
    cpy_r_r6 = Py_None;
    cpy_r_r7 = (CPyPtr)((CPyPtr)cpy_r_r5 + offsetof(PyListObject, ob_item));
    cpy_r_r8 = *(CPyPtr *)cpy_r_r7;
    *(PyObject * *)cpy_r_r8 = cpy_r_r6;
    cpy_r_r9 = CPySequence_Multiply(cpy_r_r5, cpy_r_days);
    CPy_DECREF_NO_IMM(cpy_r_r5);
    if (unlikely(cpy_r_r9 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 6, CPyStatic_globals);
        goto CPyL37;
    }
    cpy_r_r10.f0 = cpy_r_r4;
    cpy_r_r10.f1 = cpy_r_r9;
    cpy_r_r11 = CPyDef_S();
    if (unlikely(cpy_r_r11 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 7, CPyStatic_globals);
        goto CPyL38;
    }
    cpy_r_r12 = 0;
CPyL6: ;
    cpy_r_r13 = cpy_r_r12 & 1;
    cpy_r_r14 = cpy_r_r13 != 0;
    if (cpy_r_r14) goto CPyL8;
    cpy_r_r15 = cpy_r_days & 1;
    cpy_r_r16 = cpy_r_r15 != 0;
    if (!cpy_r_r16) goto CPyL9;
CPyL8: ;
    cpy_r_r17 = CPyTagged_IsLt_(cpy_r_r12, cpy_r_days);
    if (cpy_r_r17) {
        goto CPyL10;
    } else
        goto CPyL39;
CPyL9: ;
    cpy_r_r18 = (Py_ssize_t)cpy_r_r12 < (Py_ssize_t)cpy_r_days;
    if (!cpy_r_r18) goto CPyL39;
CPyL10: ;
    CPyTagged_INCREF(cpy_r_r12);
    cpy_r_day = cpy_r_r12;
    cpy_r_r19 = ((tiny___SObject *)cpy_r_r11)->_capital;
    cpy_r_r20 = CPyTagged_Subtract(cpy_r_r19, 12);
    CPyTagged_DECREF(((tiny___SObject *)cpy_r_r11)->_capital);
    ((tiny___SObject *)cpy_r_r11)->_capital = cpy_r_r20;
    CPyTagged_INCREF(cpy_r_day);
    cpy_r_r22 = ((tiny___SObject *)cpy_r_r11)->_capital;
    cpy_r_r23 = cpy_r_r22 & 1;
    cpy_r_r24 = cpy_r_r23 != 0;
    if (cpy_r_r24) goto CPyL12;
    cpy_r_r25 = 0 & 1;
    cpy_r_r26 = cpy_r_r25 != 0;
    if (!cpy_r_r26) goto CPyL13;
CPyL12: ;
    cpy_r_r27 = CPyTagged_IsLt_(0, cpy_r_r22);
    cpy_r_r28 = cpy_r_r27 ^ 1;
    cpy_r_r29 = cpy_r_r28;
    goto CPyL14;
CPyL13: ;
    cpy_r_r30 = (Py_ssize_t)cpy_r_r22 <= (Py_ssize_t)0;
    cpy_r_r29 = cpy_r_r30;
CPyL14: ;
    cpy_r_r31.f0 = cpy_r_day;
    cpy_r_r31.f1 = 12;
    cpy_r_r31.f2 = cpy_r_r29;
    cpy_r_r32 = cpy_r_r10.f0;
    CPy_INCREF_NO_IMM(cpy_r_r32);
    cpy_r_r33 = PyTuple_New(3);
    if (unlikely(cpy_r_r33 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp1 = CPyTagged_StealAsObject(cpy_r_r31.f0);
    PyTuple_SET_ITEM(cpy_r_r33, 0, __tmp1);
    PyObject *__tmp2 = CPyTagged_StealAsObject(cpy_r_r31.f1);
    PyTuple_SET_ITEM(cpy_r_r33, 1, __tmp2);
    PyObject *__tmp3 = cpy_r_r31.f2 ? Py_True : Py_False;
    CPy_INCREF(__tmp3);
    PyTuple_SET_ITEM(cpy_r_r33, 2, __tmp3);
    cpy_r_r34 = CPyList_SetItem(cpy_r_r32, cpy_r_day, cpy_r_r33);
    CPy_DECREF_NO_IMM(cpy_r_r32);
    CPyTagged_DECREF(cpy_r_day);
    if (unlikely(!cpy_r_r34)) {
        CPy_AddTraceback("tiny.py", "a", 10, CPyStatic_globals);
        goto CPyL40;
    }
    cpy_r_r35 = CPyTagged_Add(cpy_r_r12, 2);
    CPyTagged_DECREF(cpy_r_r12);
    cpy_r_r12 = cpy_r_r35;
    goto CPyL6;
CPyL16: ;
    cpy_r_r36 = CPyImport_GetModuleCache(&CPyModule_builtins);
    cpy_r_r37 = CPyStatics[3]; /* 'print' */
    cpy_r_r38 = CPyObject_GetAttr(cpy_r_r36, cpy_r_r37);
    if (unlikely(cpy_r_r38 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 11, CPyStatic_globals);
        goto CPyL38;
    }
    CPy_INCREF_NO_IMM(cpy_r_r10.f0);
    CPy_INCREF_NO_IMM(cpy_r_r10.f1);
    cpy_r_r39 = PyTuple_New(2);
    if (unlikely(cpy_r_r39 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp4 = cpy_r_r10.f0;
    PyTuple_SET_ITEM(cpy_r_r39, 0, __tmp4);
    PyObject *__tmp5 = cpy_r_r10.f1;
    PyTuple_SET_ITEM(cpy_r_r39, 1, __tmp5);
    PyObject *cpy_r_r40[1] = {cpy_r_r39};
    cpy_r_r41 = (PyObject **)&cpy_r_r40;
    cpy_r_r42 = PyObject_Vectorcall(cpy_r_r38, cpy_r_r41, 1, 0);
    CPy_DECREF(cpy_r_r38);
    if (unlikely(cpy_r_r42 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 11, CPyStatic_globals);
        goto CPyL41;
    } else
        goto CPyL42;
CPyL18: ;
    CPy_DECREF(cpy_r_r39);
    cpy_r_r43.f0 = 0;
    cpy_r_r43.f1 = 2;
    cpy_r_r44 = PyTuple_New(2);
    if (unlikely(cpy_r_r44 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp6 = CPyTagged_StealAsObject(cpy_r_r43.f0);
    PyTuple_SET_ITEM(cpy_r_r44, 0, __tmp6);
    PyObject *__tmp7 = CPyTagged_StealAsObject(cpy_r_r43.f1);
    PyTuple_SET_ITEM(cpy_r_r44, 1, __tmp7);
    cpy_r_r45 = PyObject_GetIter(cpy_r_r44);
    CPy_DECREF(cpy_r_r44);
    if (unlikely(cpy_r_r45 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 12, CPyStatic_globals);
        goto CPyL38;
    }
CPyL19: ;
    cpy_r_r46 = PyIter_Next(cpy_r_r45);
    if (cpy_r_r46 == NULL) goto CPyL43;
    if (likely(PyLong_Check(cpy_r_r46)))
        cpy_r_r47 = CPyTagged_FromObject(cpy_r_r46);
    else {
        CPy_TypeError("int", cpy_r_r46); cpy_r_r47 = CPY_INT_TAG;
    }
    CPy_DECREF(cpy_r_r46);
    if (unlikely(cpy_r_r47 == CPY_INT_TAG)) {
        CPy_AddTraceback("tiny.py", "a", 12, CPyStatic_globals);
        goto CPyL44;
    }
    cpy_r_r48 = 0;
CPyL22: ;
    cpy_r_r49 = cpy_r_r48 & 1;
    cpy_r_r50 = cpy_r_r49 != 0;
    if (cpy_r_r50) goto CPyL24;
    cpy_r_r51 = cpy_r_days & 1;
    cpy_r_r52 = cpy_r_r51 != 0;
    if (!cpy_r_r52) goto CPyL25;
CPyL24: ;
    cpy_r_r53 = CPyTagged_IsLt_(cpy_r_r48, cpy_r_days);
    if (cpy_r_r53) {
        goto CPyL26;
    } else
        goto CPyL45;
CPyL25: ;
    cpy_r_r54 = (Py_ssize_t)cpy_r_r48 < (Py_ssize_t)cpy_r_days;
    if (!cpy_r_r54) goto CPyL45;
CPyL26: ;
    CPyTagged_INCREF(cpy_r_r48);
    cpy_r_i = cpy_r_r48;
    CPy_INCREF_NO_IMM(cpy_r_r10.f0);
    CPy_INCREF_NO_IMM(cpy_r_r10.f1);
    cpy_r_r55 = PyTuple_New(2);
    if (unlikely(cpy_r_r55 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp8 = cpy_r_r10.f0;
    PyTuple_SET_ITEM(cpy_r_r55, 0, __tmp8);
    PyObject *__tmp9 = cpy_r_r10.f1;
    PyTuple_SET_ITEM(cpy_r_r55, 1, __tmp9);
    cpy_r_r56 = CPySequenceTuple_GetItem(cpy_r_r55, cpy_r_r47);
    CPy_DECREF(cpy_r_r55);
    if (unlikely(cpy_r_r56 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 14, CPyStatic_globals);
        goto CPyL46;
    }
    if (likely(PyList_Check(cpy_r_r56)))
        cpy_r_r57 = cpy_r_r56;
    else {
        CPy_TypeErrorTraceback("tiny.py", "a", 14, CPyStatic_globals, "list", cpy_r_r56);
        goto CPyL46;
    }
    cpy_r_r58 = CPyList_GetItemBorrow(cpy_r_r57, cpy_r_i);
    if (unlikely(cpy_r_r58 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 14, CPyStatic_globals);
        goto CPyL47;
    }
    cpy_r_r59 = (PyObject *)&_Py_NoneStruct;
    cpy_r_r60 = Py_None;
    cpy_r_r61 = cpy_r_r60 == cpy_r_r59;
    CPy_DECREF_NO_IMM(cpy_r_r57);
    if (!cpy_r_r61) goto CPyL48;
    CPyTagged_INCREF(cpy_r_i);
    cpy_r_r62.f0 = cpy_r_i;
    cpy_r_r62.f1 = 198;
    cpy_r_r62.f2 = 1;
    CPy_INCREF_NO_IMM(cpy_r_r10.f0);
    CPy_INCREF_NO_IMM(cpy_r_r10.f1);
    cpy_r_r63 = PyTuple_New(2);
    if (unlikely(cpy_r_r63 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp10 = cpy_r_r10.f0;
    PyTuple_SET_ITEM(cpy_r_r63, 0, __tmp10);
    PyObject *__tmp11 = cpy_r_r10.f1;
    PyTuple_SET_ITEM(cpy_r_r63, 1, __tmp11);
    cpy_r_r64 = CPySequenceTuple_GetItem(cpy_r_r63, cpy_r_r47);
    CPy_DECREF(cpy_r_r63);
    if (unlikely(cpy_r_r64 == NULL)) {
        CPy_AddTraceback("tiny.py", "a", 15, CPyStatic_globals);
        goto CPyL49;
    }
    if (likely(PyList_Check(cpy_r_r64)))
        cpy_r_r65 = cpy_r_r64;
    else {
        CPy_TypeErrorTraceback("tiny.py", "a", 15, CPyStatic_globals, "list", cpy_r_r64);
        goto CPyL49;
    }
    cpy_r_r66 = PyTuple_New(3);
    if (unlikely(cpy_r_r66 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp12 = CPyTagged_StealAsObject(cpy_r_r62.f0);
    PyTuple_SET_ITEM(cpy_r_r66, 0, __tmp12);
    PyObject *__tmp13 = CPyTagged_StealAsObject(cpy_r_r62.f1);
    PyTuple_SET_ITEM(cpy_r_r66, 1, __tmp13);
    PyObject *__tmp14 = cpy_r_r62.f2 ? Py_True : Py_False;
    CPy_INCREF(__tmp14);
    PyTuple_SET_ITEM(cpy_r_r66, 2, __tmp14);
    cpy_r_r67 = CPyList_SetItem(cpy_r_r65, cpy_r_i, cpy_r_r66);
    CPy_DECREF_NO_IMM(cpy_r_r65);
    CPyTagged_DECREF(cpy_r_i);
    if (unlikely(!cpy_r_r67)) {
        CPy_AddTraceback("tiny.py", "a", 15, CPyStatic_globals);
        goto CPyL50;
    }
CPyL33: ;
    cpy_r_r68 = CPyTagged_Add(cpy_r_r48, 2);
    CPyTagged_DECREF(cpy_r_r48);
    cpy_r_r48 = cpy_r_r68;
    goto CPyL22;
CPyL34: ;
    cpy_r_r69 = CPy_NoErrOccurred();
    if (unlikely(!cpy_r_r69)) {
        CPy_AddTraceback("tiny.py", "a", 12, CPyStatic_globals);
        goto CPyL38;
    }
    return cpy_r_r10;
CPyL36: ;
    tuple_T2OO __tmp15 = { NULL, NULL };
    cpy_r_r70 = __tmp15;
    return cpy_r_r70;
CPyL37: ;
    CPy_DecRef(cpy_r_r4);
    goto CPyL36;
CPyL38: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    goto CPyL36;
CPyL39: ;
    CPy_DECREF_NO_IMM(cpy_r_r11);
    CPyTagged_DECREF(cpy_r_r12);
    goto CPyL16;
CPyL40: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r11);
    CPyTagged_DecRef(cpy_r_r12);
    goto CPyL36;
CPyL41: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r39);
    goto CPyL36;
CPyL42: ;
    CPy_DECREF(cpy_r_r42);
    goto CPyL18;
CPyL43: ;
    CPy_DECREF(cpy_r_r45);
    goto CPyL34;
CPyL44: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r45);
    goto CPyL36;
CPyL45: ;
    CPyTagged_DECREF(cpy_r_r47);
    CPyTagged_DECREF(cpy_r_r48);
    goto CPyL19;
CPyL46: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r45);
    CPyTagged_DecRef(cpy_r_r47);
    CPyTagged_DecRef(cpy_r_r48);
    CPyTagged_DecRef(cpy_r_i);
    goto CPyL36;
CPyL47: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r45);
    CPyTagged_DecRef(cpy_r_r47);
    CPyTagged_DecRef(cpy_r_r48);
    CPyTagged_DecRef(cpy_r_i);
    CPy_DecRef(cpy_r_r57);
    goto CPyL36;
CPyL48: ;
    CPyTagged_DECREF(cpy_r_i);
    goto CPyL33;
CPyL49: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r45);
    CPyTagged_DecRef(cpy_r_r47);
    CPyTagged_DecRef(cpy_r_r48);
    CPyTagged_DecRef(cpy_r_i);
    CPyTagged_DecRef(cpy_r_r62.f0);
    CPyTagged_DecRef(cpy_r_r62.f1);
    goto CPyL36;
CPyL50: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r45);
    CPyTagged_DecRef(cpy_r_r47);
    CPyTagged_DecRef(cpy_r_r48);
    goto CPyL36;
}

PyObject *CPyPy_a(PyObject *self, PyObject *const *args, size_t nargs, PyObject *kwnames) {
    static const char * const kwlist[] = {"days", 0};
    static CPyArg_Parser parser = {"O:a", kwlist, 0};
    PyObject *obj_days;
    if (!CPyArg_ParseStackAndKeywordsOneArg(args, nargs, kwnames, &parser, &obj_days)) {
        return NULL;
    }
    CPyTagged arg_days;
    if (likely(PyLong_Check(obj_days)))
        arg_days = CPyTagged_BorrowFromObject(obj_days);
    else {
        CPy_TypeError("int", obj_days); goto fail;
    }
    tuple_T2OO retval = CPyDef_a(arg_days);
    if (retval.f0 == NULL) {
        return NULL;
    }
    PyObject *retbox = PyTuple_New(2);
    if (unlikely(retbox == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp16 = retval.f0;
    PyTuple_SET_ITEM(retbox, 0, __tmp16);
    PyObject *__tmp17 = retval.f1;
    PyTuple_SET_ITEM(retbox, 1, __tmp17);
    return retbox;
fail: ;
    CPy_AddTraceback("tiny.py", "a", 5, CPyStatic_globals);
    return NULL;
}

tuple_T2OO CPyDef_b(CPyTagged cpy_r_days) {
    PyObject *cpy_r_r0;
    PyObject *cpy_r_r1;
    CPyPtr cpy_r_r2;
    CPyPtr cpy_r_r3;
    PyObject *cpy_r_r4;
    PyObject *cpy_r_r5;
    PyObject *cpy_r_r6;
    CPyPtr cpy_r_r7;
    CPyPtr cpy_r_r8;
    PyObject *cpy_r_r9;
    tuple_T2OO cpy_r_r10;
    PyObject *cpy_r_r11;
    CPyTagged cpy_r_r12;
    int64_t cpy_r_r13;
    char cpy_r_r14;
    int64_t cpy_r_r15;
    char cpy_r_r16;
    char cpy_r_r17;
    char cpy_r_r18;
    CPyTagged cpy_r_day;
    CPyTagged cpy_r_r19;
    CPyTagged cpy_r_r20;
    char cpy_r_r21;
    CPyTagged cpy_r_r22;
    int64_t cpy_r_r23;
    char cpy_r_r24;
    int64_t cpy_r_r25;
    char cpy_r_r26;
    char cpy_r_r27;
    char cpy_r_r28;
    char cpy_r_r29;
    char cpy_r_r30;
    tuple_T3IIC cpy_r_r31;
    PyObject *cpy_r_r32;
    PyObject *cpy_r_r33;
    char cpy_r_r34;
    CPyTagged cpy_r_r35;
    tuple_T2II cpy_r_r36;
    PyObject *cpy_r_r37;
    PyObject *cpy_r_r38;
    PyObject *cpy_r_r39;
    CPyTagged cpy_r_r40;
    CPyTagged cpy_r_r41;
    int64_t cpy_r_r42;
    char cpy_r_r43;
    int64_t cpy_r_r44;
    char cpy_r_r45;
    char cpy_r_r46;
    char cpy_r_r47;
    CPyTagged cpy_r_i;
    PyObject *cpy_r_r48;
    PyObject *cpy_r_r49;
    PyObject *cpy_r_r50;
    PyObject *cpy_r_r51;
    PyObject *cpy_r_r52;
    PyObject *cpy_r_r53;
    char cpy_r_r54;
    tuple_T3IIC cpy_r_r55;
    PyObject *cpy_r_r56;
    PyObject *cpy_r_r57;
    PyObject *cpy_r_r58;
    PyObject *cpy_r_r59;
    char cpy_r_r60;
    CPyTagged cpy_r_r61;
    char cpy_r_r62;
    tuple_T2OO cpy_r_r63;
    cpy_r_r0 = PyList_New(1);
    if (unlikely(cpy_r_r0 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 18, CPyStatic_globals);
        goto CPyL35;
    }
    cpy_r_r1 = Py_None;
    cpy_r_r2 = (CPyPtr)((CPyPtr)cpy_r_r0 + offsetof(PyListObject, ob_item));
    cpy_r_r3 = *(CPyPtr *)cpy_r_r2;
    *(PyObject * *)cpy_r_r3 = cpy_r_r1;
    cpy_r_r4 = CPySequence_Multiply(cpy_r_r0, cpy_r_days);
    CPy_DECREF_NO_IMM(cpy_r_r0);
    if (unlikely(cpy_r_r4 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 18, CPyStatic_globals);
        goto CPyL35;
    }
    cpy_r_r5 = PyList_New(1);
    if (unlikely(cpy_r_r5 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 18, CPyStatic_globals);
        goto CPyL36;
    }
    cpy_r_r6 = Py_None;
    cpy_r_r7 = (CPyPtr)((CPyPtr)cpy_r_r5 + offsetof(PyListObject, ob_item));
    cpy_r_r8 = *(CPyPtr *)cpy_r_r7;
    *(PyObject * *)cpy_r_r8 = cpy_r_r6;
    cpy_r_r9 = CPySequence_Multiply(cpy_r_r5, cpy_r_days);
    CPy_DECREF_NO_IMM(cpy_r_r5);
    if (unlikely(cpy_r_r9 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 18, CPyStatic_globals);
        goto CPyL36;
    }
    cpy_r_r10.f0 = cpy_r_r4;
    cpy_r_r10.f1 = cpy_r_r9;
    cpy_r_r11 = CPyDef_S();
    if (unlikely(cpy_r_r11 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 19, CPyStatic_globals);
        goto CPyL37;
    }
    cpy_r_r12 = 0;
CPyL6: ;
    cpy_r_r13 = cpy_r_r12 & 1;
    cpy_r_r14 = cpy_r_r13 != 0;
    if (cpy_r_r14) goto CPyL8;
    cpy_r_r15 = cpy_r_days & 1;
    cpy_r_r16 = cpy_r_r15 != 0;
    if (!cpy_r_r16) goto CPyL9;
CPyL8: ;
    cpy_r_r17 = CPyTagged_IsLt_(cpy_r_r12, cpy_r_days);
    if (cpy_r_r17) {
        goto CPyL10;
    } else
        goto CPyL38;
CPyL9: ;
    cpy_r_r18 = (Py_ssize_t)cpy_r_r12 < (Py_ssize_t)cpy_r_days;
    if (!cpy_r_r18) goto CPyL38;
CPyL10: ;
    CPyTagged_INCREF(cpy_r_r12);
    cpy_r_day = cpy_r_r12;
    cpy_r_r19 = ((tiny___SObject *)cpy_r_r11)->_capital;
    cpy_r_r20 = CPyTagged_Subtract(cpy_r_r19, 12);
    CPyTagged_DECREF(((tiny___SObject *)cpy_r_r11)->_capital);
    ((tiny___SObject *)cpy_r_r11)->_capital = cpy_r_r20;
    CPyTagged_INCREF(cpy_r_day);
    cpy_r_r22 = ((tiny___SObject *)cpy_r_r11)->_capital;
    cpy_r_r23 = cpy_r_r22 & 1;
    cpy_r_r24 = cpy_r_r23 != 0;
    if (cpy_r_r24) goto CPyL12;
    cpy_r_r25 = 0 & 1;
    cpy_r_r26 = cpy_r_r25 != 0;
    if (!cpy_r_r26) goto CPyL13;
CPyL12: ;
    cpy_r_r27 = CPyTagged_IsLt_(0, cpy_r_r22);
    cpy_r_r28 = cpy_r_r27 ^ 1;
    cpy_r_r29 = cpy_r_r28;
    goto CPyL14;
CPyL13: ;
    cpy_r_r30 = (Py_ssize_t)cpy_r_r22 <= (Py_ssize_t)0;
    cpy_r_r29 = cpy_r_r30;
CPyL14: ;
    cpy_r_r31.f0 = cpy_r_day;
    cpy_r_r31.f1 = 12;
    cpy_r_r31.f2 = cpy_r_r29;
    cpy_r_r32 = cpy_r_r10.f0;
    CPy_INCREF_NO_IMM(cpy_r_r32);
    cpy_r_r33 = PyTuple_New(3);
    if (unlikely(cpy_r_r33 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp18 = CPyTagged_StealAsObject(cpy_r_r31.f0);
    PyTuple_SET_ITEM(cpy_r_r33, 0, __tmp18);
    PyObject *__tmp19 = CPyTagged_StealAsObject(cpy_r_r31.f1);
    PyTuple_SET_ITEM(cpy_r_r33, 1, __tmp19);
    PyObject *__tmp20 = cpy_r_r31.f2 ? Py_True : Py_False;
    CPy_INCREF(__tmp20);
    PyTuple_SET_ITEM(cpy_r_r33, 2, __tmp20);
    cpy_r_r34 = CPyList_SetItem(cpy_r_r32, cpy_r_day, cpy_r_r33);
    CPy_DECREF_NO_IMM(cpy_r_r32);
    CPyTagged_DECREF(cpy_r_day);
    if (unlikely(!cpy_r_r34)) {
        CPy_AddTraceback("tiny.py", "b", 22, CPyStatic_globals);
        goto CPyL39;
    }
    cpy_r_r35 = CPyTagged_Add(cpy_r_r12, 2);
    CPyTagged_DECREF(cpy_r_r12);
    cpy_r_r12 = cpy_r_r35;
    goto CPyL6;
CPyL16: ;
    cpy_r_r36.f0 = 0;
    cpy_r_r36.f1 = 2;
    cpy_r_r37 = PyTuple_New(2);
    if (unlikely(cpy_r_r37 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp21 = CPyTagged_StealAsObject(cpy_r_r36.f0);
    PyTuple_SET_ITEM(cpy_r_r37, 0, __tmp21);
    PyObject *__tmp22 = CPyTagged_StealAsObject(cpy_r_r36.f1);
    PyTuple_SET_ITEM(cpy_r_r37, 1, __tmp22);
    cpy_r_r38 = PyObject_GetIter(cpy_r_r37);
    CPy_DECREF(cpy_r_r37);
    if (unlikely(cpy_r_r38 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 23, CPyStatic_globals);
        goto CPyL37;
    }
CPyL17: ;
    cpy_r_r39 = PyIter_Next(cpy_r_r38);
    if (cpy_r_r39 == NULL) goto CPyL40;
    if (likely(PyLong_Check(cpy_r_r39)))
        cpy_r_r40 = CPyTagged_FromObject(cpy_r_r39);
    else {
        CPy_TypeError("int", cpy_r_r39); cpy_r_r40 = CPY_INT_TAG;
    }
    CPy_DECREF(cpy_r_r39);
    if (unlikely(cpy_r_r40 == CPY_INT_TAG)) {
        CPy_AddTraceback("tiny.py", "b", 23, CPyStatic_globals);
        goto CPyL41;
    }
    cpy_r_r41 = 0;
CPyL20: ;
    cpy_r_r42 = cpy_r_r41 & 1;
    cpy_r_r43 = cpy_r_r42 != 0;
    if (cpy_r_r43) goto CPyL22;
    cpy_r_r44 = cpy_r_days & 1;
    cpy_r_r45 = cpy_r_r44 != 0;
    if (!cpy_r_r45) goto CPyL23;
CPyL22: ;
    cpy_r_r46 = CPyTagged_IsLt_(cpy_r_r41, cpy_r_days);
    if (cpy_r_r46) {
        goto CPyL24;
    } else
        goto CPyL42;
CPyL23: ;
    cpy_r_r47 = (Py_ssize_t)cpy_r_r41 < (Py_ssize_t)cpy_r_days;
    if (!cpy_r_r47) goto CPyL42;
CPyL24: ;
    CPyTagged_INCREF(cpy_r_r41);
    cpy_r_i = cpy_r_r41;
    CPy_INCREF_NO_IMM(cpy_r_r10.f0);
    CPy_INCREF_NO_IMM(cpy_r_r10.f1);
    cpy_r_r48 = PyTuple_New(2);
    if (unlikely(cpy_r_r48 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp23 = cpy_r_r10.f0;
    PyTuple_SET_ITEM(cpy_r_r48, 0, __tmp23);
    PyObject *__tmp24 = cpy_r_r10.f1;
    PyTuple_SET_ITEM(cpy_r_r48, 1, __tmp24);
    cpy_r_r49 = CPySequenceTuple_GetItem(cpy_r_r48, cpy_r_r40);
    CPy_DECREF(cpy_r_r48);
    if (unlikely(cpy_r_r49 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 25, CPyStatic_globals);
        goto CPyL43;
    }
    if (likely(PyList_Check(cpy_r_r49)))
        cpy_r_r50 = cpy_r_r49;
    else {
        CPy_TypeErrorTraceback("tiny.py", "b", 25, CPyStatic_globals, "list", cpy_r_r49);
        goto CPyL43;
    }
    cpy_r_r51 = CPyList_GetItemBorrow(cpy_r_r50, cpy_r_i);
    if (unlikely(cpy_r_r51 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 25, CPyStatic_globals);
        goto CPyL44;
    }
    if (unlikely(!(PyTuple_Check(cpy_r_r51) && PyTuple_GET_SIZE(cpy_r_r51) == 3))) {
        cpy_r_r52 = NULL;
        goto __LL26;
    }
    if (likely(PyLong_Check(PyTuple_GET_ITEM(cpy_r_r51, 0))))
        cpy_r_r52 = PyTuple_GET_ITEM(cpy_r_r51, 0);
    else {
        cpy_r_r52 = NULL;
    }
    if (cpy_r_r52 == NULL) goto __LL26;
    if (likely(PyLong_Check(PyTuple_GET_ITEM(cpy_r_r51, 1))))
        cpy_r_r52 = PyTuple_GET_ITEM(cpy_r_r51, 1);
    else {
        cpy_r_r52 = NULL;
    }
    if (cpy_r_r52 == NULL) goto __LL26;
    if (likely(PyBool_Check(PyTuple_GET_ITEM(cpy_r_r51, 2))))
        cpy_r_r52 = PyTuple_GET_ITEM(cpy_r_r51, 2);
    else {
        cpy_r_r52 = NULL;
    }
    if (cpy_r_r52 == NULL) goto __LL26;
    cpy_r_r52 = cpy_r_r51;
__LL26: ;
    if (cpy_r_r52 != NULL) goto __LL25;
    if (cpy_r_r51 == Py_None)
        cpy_r_r52 = cpy_r_r51;
    else {
        cpy_r_r52 = NULL;
    }
    if (cpy_r_r52 != NULL) goto __LL25;
    CPy_TypeErrorTraceback("tiny.py", "b", 25, CPyStatic_globals, "tuple[int, int, bool] or None", cpy_r_r51);
    goto CPyL44;
__LL25: ;
    cpy_r_r53 = (PyObject *)&_Py_NoneStruct;
    cpy_r_r54 = cpy_r_r52 == cpy_r_r53;
    CPy_DECREF_NO_IMM(cpy_r_r50);
    if (!cpy_r_r54) goto CPyL45;
    CPyTagged_INCREF(cpy_r_i);
    cpy_r_r55.f0 = cpy_r_i;
    cpy_r_r55.f1 = 198;
    cpy_r_r55.f2 = 1;
    CPy_INCREF_NO_IMM(cpy_r_r10.f0);
    CPy_INCREF_NO_IMM(cpy_r_r10.f1);
    cpy_r_r56 = PyTuple_New(2);
    if (unlikely(cpy_r_r56 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp27 = cpy_r_r10.f0;
    PyTuple_SET_ITEM(cpy_r_r56, 0, __tmp27);
    PyObject *__tmp28 = cpy_r_r10.f1;
    PyTuple_SET_ITEM(cpy_r_r56, 1, __tmp28);
    cpy_r_r57 = CPySequenceTuple_GetItem(cpy_r_r56, cpy_r_r40);
    CPy_DECREF(cpy_r_r56);
    if (unlikely(cpy_r_r57 == NULL)) {
        CPy_AddTraceback("tiny.py", "b", 26, CPyStatic_globals);
        goto CPyL46;
    }
    if (likely(PyList_Check(cpy_r_r57)))
        cpy_r_r58 = cpy_r_r57;
    else {
        CPy_TypeErrorTraceback("tiny.py", "b", 26, CPyStatic_globals, "list", cpy_r_r57);
        goto CPyL46;
    }
    cpy_r_r59 = PyTuple_New(3);
    if (unlikely(cpy_r_r59 == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp29 = CPyTagged_StealAsObject(cpy_r_r55.f0);
    PyTuple_SET_ITEM(cpy_r_r59, 0, __tmp29);
    PyObject *__tmp30 = CPyTagged_StealAsObject(cpy_r_r55.f1);
    PyTuple_SET_ITEM(cpy_r_r59, 1, __tmp30);
    PyObject *__tmp31 = cpy_r_r55.f2 ? Py_True : Py_False;
    CPy_INCREF(__tmp31);
    PyTuple_SET_ITEM(cpy_r_r59, 2, __tmp31);
    cpy_r_r60 = CPyList_SetItem(cpy_r_r58, cpy_r_i, cpy_r_r59);
    CPy_DECREF_NO_IMM(cpy_r_r58);
    CPyTagged_DECREF(cpy_r_i);
    if (unlikely(!cpy_r_r60)) {
        CPy_AddTraceback("tiny.py", "b", 26, CPyStatic_globals);
        goto CPyL47;
    }
CPyL32: ;
    cpy_r_r61 = CPyTagged_Add(cpy_r_r41, 2);
    CPyTagged_DECREF(cpy_r_r41);
    cpy_r_r41 = cpy_r_r61;
    goto CPyL20;
CPyL33: ;
    cpy_r_r62 = CPy_NoErrOccurred();
    if (unlikely(!cpy_r_r62)) {
        CPy_AddTraceback("tiny.py", "b", 23, CPyStatic_globals);
        goto CPyL37;
    }
    return cpy_r_r10;
CPyL35: ;
    tuple_T2OO __tmp32 = { NULL, NULL };
    cpy_r_r63 = __tmp32;
    return cpy_r_r63;
CPyL36: ;
    CPy_DecRef(cpy_r_r4);
    goto CPyL35;
CPyL37: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    goto CPyL35;
CPyL38: ;
    CPy_DECREF_NO_IMM(cpy_r_r11);
    CPyTagged_DECREF(cpy_r_r12);
    goto CPyL16;
CPyL39: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r11);
    CPyTagged_DecRef(cpy_r_r12);
    goto CPyL35;
CPyL40: ;
    CPy_DECREF(cpy_r_r38);
    goto CPyL33;
CPyL41: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r38);
    goto CPyL35;
CPyL42: ;
    CPyTagged_DECREF(cpy_r_r40);
    CPyTagged_DECREF(cpy_r_r41);
    goto CPyL17;
CPyL43: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r38);
    CPyTagged_DecRef(cpy_r_r40);
    CPyTagged_DecRef(cpy_r_r41);
    CPyTagged_DecRef(cpy_r_i);
    goto CPyL35;
CPyL44: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r38);
    CPyTagged_DecRef(cpy_r_r40);
    CPyTagged_DecRef(cpy_r_r41);
    CPyTagged_DecRef(cpy_r_i);
    CPy_DecRef(cpy_r_r50);
    goto CPyL35;
CPyL45: ;
    CPyTagged_DECREF(cpy_r_i);
    goto CPyL32;
CPyL46: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r38);
    CPyTagged_DecRef(cpy_r_r40);
    CPyTagged_DecRef(cpy_r_r41);
    CPyTagged_DecRef(cpy_r_i);
    CPyTagged_DecRef(cpy_r_r55.f0);
    CPyTagged_DecRef(cpy_r_r55.f1);
    goto CPyL35;
CPyL47: ;
    CPy_DecRef(cpy_r_r10.f0);
    CPy_DecRef(cpy_r_r10.f1);
    CPy_DecRef(cpy_r_r38);
    CPyTagged_DecRef(cpy_r_r40);
    CPyTagged_DecRef(cpy_r_r41);
    goto CPyL35;
}

PyObject *CPyPy_b(PyObject *self, PyObject *const *args, size_t nargs, PyObject *kwnames) {
    static const char * const kwlist[] = {"days", 0};
    static CPyArg_Parser parser = {"O:b", kwlist, 0};
    PyObject *obj_days;
    if (!CPyArg_ParseStackAndKeywordsOneArg(args, nargs, kwnames, &parser, &obj_days)) {
        return NULL;
    }
    CPyTagged arg_days;
    if (likely(PyLong_Check(obj_days)))
        arg_days = CPyTagged_BorrowFromObject(obj_days);
    else {
        CPy_TypeError("int", obj_days); goto fail;
    }
    tuple_T2OO retval = CPyDef_b(arg_days);
    if (retval.f0 == NULL) {
        return NULL;
    }
    PyObject *retbox = PyTuple_New(2);
    if (unlikely(retbox == NULL))
        CPyError_OutOfMemory();
    PyObject *__tmp33 = retval.f0;
    PyTuple_SET_ITEM(retbox, 0, __tmp33);
    PyObject *__tmp34 = retval.f1;
    PyTuple_SET_ITEM(retbox, 1, __tmp34);
    return retbox;
fail: ;
    CPy_AddTraceback("tiny.py", "b", 17, CPyStatic_globals);
    return NULL;
}

char CPyDef___top_level__(void) {
    void *cpy_r_r0;
    PyObject *cpy_r_r1;
    PyObject *cpy_r_r2;
    PyObject *cpy_r_r3;
    char cpy_r_r4;
    PyObject *cpy_r_r5;
    PyObject *cpy_r_r6;
    PyObject *cpy_r_r7;
    PyObject *cpy_r_r8;
    PyObject *cpy_r_r9;
    void *cpy_r_r10;
    PyObject *cpy_r_r11;
    PyObject *cpy_r_r12;
    PyObject *cpy_r_r13;
    PyObject *cpy_r_r14;
    char cpy_r_r15;
    char cpy_r_r16;
    PyObject *cpy_r_r17;
    PyObject *cpy_r_r18;
    PyObject *cpy_r_r19;
    int32_t cpy_r_r20;
    char cpy_r_r21;
    PyObject *cpy_r_r22;
    PyObject *cpy_r_r23;
    int32_t cpy_r_r24;
    char cpy_r_r25;
    char cpy_r_r26;
    char cpy_r_r27;
    cpy_r_r0 = (void *)&CPyModule_builtins;
    cpy_r_r1 = CPyStatics[4]; /* 'builtins' */
    cpy_r_r2 = CPyImport_GetModuleCacheForImport(cpy_r_r0, cpy_r_r1);
    if (unlikely(cpy_r_r2 == NULL)) {
        CPy_AddTraceback("tiny.py", "<module>", 1, CPyStatic_globals);
        goto CPyL13;
    }
    cpy_r_r3 = (PyObject *)&_Py_NoneStruct;
    cpy_r_r4 = cpy_r_r2 != cpy_r_r3;
    if (cpy_r_r4) goto CPyL4;
    cpy_r_r5 = PyImport_Import(cpy_r_r1);
    if (unlikely(cpy_r_r5 == NULL)) {
        CPy_AddTraceback("tiny.py", "<module>", 1, CPyStatic_globals);
        goto CPyL13;
    }
    CPyImport_ReplaceModuleCacheForImport(cpy_r_r0, cpy_r_r5);
    CPy_DECREF(cpy_r_r5);
CPyL4: ;
    cpy_r_r6 = CPyStatics[11]; /* ('Optional',) */
    cpy_r_r7 = CPyStatics[6]; /* 'typing' */
    cpy_r_r8 = CPyStatic_globals;
    cpy_r_r9 = CPyImport_ImportFromMany(cpy_r_r7, cpy_r_r6, cpy_r_r6, cpy_r_r8);
    if (unlikely(cpy_r_r9 == NULL)) {
        CPy_AddTraceback("tiny.py", "<module>", 1, CPyStatic_globals);
        goto CPyL13;
    }
    cpy_r_r10 = (void *)&CPyModule_typing;
    CPyImport_ReplaceModuleCacheForImport(cpy_r_r10, cpy_r_r9);
    CPy_DECREF(cpy_r_r9);
    cpy_r_r11 = NULL;
    cpy_r_r12 = CPyStatics[7]; /* 'tiny' */
    cpy_r_r13 = (PyObject *)CPyType_S_template;
    cpy_r_r14 = CPyType_FromTemplate(cpy_r_r13, cpy_r_r11, cpy_r_r12);
    if (unlikely(cpy_r_r14 == NULL)) {
        CPy_AddTraceback("tiny.py", "<module>", 2, CPyStatic_globals);
        goto CPyL13;
    }
    cpy_r_r15 = CPyDef_S_trait_vtable_setup();
    if (unlikely(cpy_r_r15 == 2)) {
        CPy_AddTraceback("tiny.py", "<module>", 2, CPyStatic_globals);
        goto CPyL14;
    }
    cpy_r_r16 = CPyDef_S_coroutine_setup(cpy_r_r14);
    if (unlikely(cpy_r_r16 == 2)) {
        CPy_AddTraceback("tiny.py", "<module>", 2, CPyStatic_globals);
        goto CPyL14;
    }
    cpy_r_r17 = CPyStatics[8]; /* '__mypyc_attrs__' */
    cpy_r_r18 = CPyStatics[9]; /* 'capital' */
    cpy_r_r19 = PyTuple_Pack(1, cpy_r_r18);
    if (unlikely(cpy_r_r19 == NULL)) {
        CPy_AddTraceback("tiny.py", "<module>", 2, CPyStatic_globals);
        goto CPyL14;
    }
    cpy_r_r20 = PyObject_SetAttr(cpy_r_r14, cpy_r_r17, cpy_r_r19);
    CPy_DECREF(cpy_r_r19);
    cpy_r_r21 = cpy_r_r20 >= 0;
    if (unlikely(!cpy_r_r21)) {
        CPy_AddTraceback("tiny.py", "<module>", 2, CPyStatic_globals);
        goto CPyL14;
    }
    CPyType_S = (PyTypeObject *)cpy_r_r14;
    CPy_INCREF(CPyType_S);
    cpy_r_r22 = CPyStatic_globals;
    cpy_r_r23 = CPyStatics[10]; /* 'S' */
    cpy_r_r24 = PyDict_SetItem(cpy_r_r22, cpy_r_r23, cpy_r_r14);
    cpy_r_r25 = cpy_r_r24 >= 0;
    if (unlikely(!cpy_r_r25)) {
        CPy_AddTraceback("tiny.py", "<module>", 2, CPyStatic_globals);
        goto CPyL14;
    }
    cpy_r_r26 = CPy_InitSubclass(cpy_r_r14);
    CPy_DECREF(cpy_r_r14);
    if (unlikely(!cpy_r_r26)) {
        CPy_AddTraceback("tiny.py", "<module>", 2, CPyStatic_globals);
        goto CPyL13;
    }
    return 1;
CPyL13: ;
    cpy_r_r27 = 2;
    return cpy_r_r27;
CPyL14: ;
    CPy_DecRef(cpy_r_r14);
    goto CPyL13;
}

int CPyGlobalsInit(void)
{
    static int is_initialized = 0;
    if (is_initialized) return 0;
    
    CPy_Init();
    CPyModule_tiny = (CPyModuleCache)Py_None;
    CPyModule_builtins = (CPyModuleCache)Py_None;
    CPyModule_typing = (CPyModuleCache)Py_None;
    if (CPyStatics_Initialize(CPyStatics, CPyLit_Str, CPyLit_Bytes, CPyLit_Int, CPyLit_Float, CPyLit_Complex, CPyLit_Tuple, CPyLit_FrozenSet) < 0) {
        return -1;
    }
    is_initialized = 1;
    return 0;
}

PyObject *CPyStatics[12];
const char * const CPyLit_Str[] = {
    "\b\005print\bbuiltins\bOptional\006typing\004tiny\017__mypyc_attrs__\acapital\001S",
    "",
};
const char * const CPyLit_Bytes[] = {
    "",
};
const char * const CPyLit_Int[] = {
    "",
};
const double CPyLit_Float[] = {0};
const double CPyLit_Complex[] = {0};
const int CPyLit_Tuple[] = {1, 1, 5};
const int CPyLit_FrozenSet[] = {0};
CPyModule *CPyModule_tiny__internal = NULL;
CPyImportState CPyImportState_tiny = {0};
CPyModuleCache CPyModule_tiny;
PyObject *CPyStatic_globals;
CPyModuleCache CPyModule_builtins;
CPyModuleCache CPyModule_typing;
int CPyExec_tiny(PyObject *module);
PyTypeObject *CPyType_S;
PyObject *CPyDef_S(void);
char CPyDef_S_____init__(PyObject *cpy_r_self);
PyObject *CPyPy_S_____init__(PyObject *self, PyObject *args, PyObject *kw);
tuple_T2OO CPyDef_a(CPyTagged cpy_r_days);
PyObject *CPyPy_a(PyObject *self, PyObject *const *args, size_t nargs, PyObject *kwnames);
tuple_T2OO CPyDef_b(CPyTagged cpy_r_days);
PyObject *CPyPy_b(PyObject *self, PyObject *const *args, size_t nargs, PyObject *kwnames);
char CPyDef___top_level__(void);
