#ifndef MYPYC_LIBRT_INTERNAL_H
#define MYPYC_LIBRT_INTERNAL_H
#include <Python.h>
#include <CPy.h>
#include "__native.h"

int CPyGlobalsInit(void);

extern PyObject *CPyStatics[12];
extern const char * const CPyLit_Str[];
extern const char * const CPyLit_Bytes[];
extern const char * const CPyLit_Int[];
extern const double CPyLit_Float[];
extern const double CPyLit_Complex[];
extern const int CPyLit_Tuple[];
extern const int CPyLit_FrozenSet[];
extern CPyModule *CPyModule_tiny__internal;
extern CPyImportState CPyImportState_tiny;
extern CPyModuleCache CPyModule_tiny;
extern PyObject *CPyStatic_globals;
extern CPyModuleCache CPyModule_builtins;
extern CPyModuleCache CPyModule_typing;
extern int CPyExec_tiny(PyObject *module);
extern PyTypeObject *CPyType_S;
extern PyObject *CPyDef_S(void);
extern char CPyDef_S_____init__(PyObject *cpy_r_self);
extern PyObject *CPyPy_S_____init__(PyObject *self, PyObject *args, PyObject *kw);
extern tuple_T2OO CPyDef_a(CPyTagged cpy_r_days);
extern PyObject *CPyPy_a(PyObject *self, PyObject *const *args, size_t nargs, PyObject *kwnames);
extern tuple_T2OO CPyDef_b(CPyTagged cpy_r_days);
extern PyObject *CPyPy_b(PyObject *self, PyObject *const *args, size_t nargs, PyObject *kwnames);
extern char CPyDef___top_level__(void);
#endif
