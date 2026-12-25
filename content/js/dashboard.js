/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.03636363636363, "KoPercent": 1.9636363636363636};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8307210031347962, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4915254237288136, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/99e4d110-e2c4-4ba3-966c-d72f849c14fc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=43ecd9cb-3ea7-4590-ae21-be1a9d97e99a"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6071428571428571, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/94295acf-9321-40b2-8d47-82632cd245d0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8c51dddb-4fd0-44ee-b9de-13895479740e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.6923076923076923, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6bdfa14c-114c-4224-836d-73bb501970cf"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c7299d4f-2527-4b4f-950c-8b3a16b65de2"], "isController": false}, {"data": [0.8863636363636364, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.20454545454545456, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ea223852-cf6d-4212-91f2-e227b0d04495"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1a6904bf-c30a-4764-974b-3a94fd5b18eb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c0fbf01f-d72a-4d6c-a9d4-dcab86321d94"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8b702dcc-4f79-4670-8544-8f611cbbdecd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=63b9dd5b-56b8-4d49-9929-09e6c6d2764b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5307457c-9c88-4bc7-9967-455148e572b5"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2916666666666667, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/63b9dd5b-56b8-4d49-9929-09e6c6d2764b"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6cf5b247-1368-42d8-825e-852879c1dfc8"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=94295acf-9321-40b2-8d47-82632cd245d0"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4915254237288136, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4772727272727273, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.41935483870967744, 500, 1500, "addBook"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/6bdfa14c-114c-4224-836d-73bb501970cf"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8305084745762712, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8c51dddb-4fd0-44ee-b9de-13895479740e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/43ecd9cb-3ea7-4590-ae21-be1a9d97e99a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9426229508196722, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=99e4d110-e2c4-4ba3-966c-d72f849c14fc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ea223852-cf6d-4212-91f2-e227b0d04495"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c7299d4f-2527-4b4f-950c-8b3a16b65de2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8b702dcc-4f79-4670-8544-8f611cbbdecd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d6a4dcb4-1439-488e-8574-ba29ce303efd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6cf5b247-1368-42d8-825e-852879c1dfc8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5307457c-9c88-4bc7-9967-455148e572b5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1dbedafb-4afd-4b86-9b44-3848d5a0a355"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1375, 27, 1.9636363636363636, 251.50545454545485, 76, 1645, 86.0, 637.0, 771.8000000000002, 1050.64, 5.381183469004384, 761.9801425157522, 3.9432188833065904], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 59, 0, 0.0, 1157.9322033898306, 941, 1987, 1133.0, 1355.0, 1375.0, 1987.0, 0.24739086498748372, 297.69463374752087, 1.2164189504023246], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/99e4d110-e2c4-4ba3-966c-d72f849c14fc", 3, 0, 0.0, 282.6666666666667, 176, 486, 186.0, 486.0, 486.0, 486.0, 0.046764664619413567, 0.03006517337999408, 0.029989059017006752], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=43ecd9cb-3ea7-4590-ae21-be1a9d97e99a", 1, 0, 0.0, 384.0, 384, 384, 384.0, 384.0, 384.0, 384.0, 2.6041666666666665, 0.4704793294270833, 1.7954508463541665], "isController": false}, {"data": ["deleteBook", 14, 3, 21.428571428571427, 478.35714285714283, 82, 1117, 458.5, 1054.5, 1117.0, 1117.0, 0.07626726227766731, 0.01564606712880996, 0.05105586747201264], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 3, 21.428571428571427, 478.35714285714283, 82, 1117, 458.5, 1054.5, 1117.0, 1117.0, 0.07555071071632867, 0.015499068095474512, 0.050576183785198535], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 89.05555555555554, 79, 239, 80.0, 96.80000000000022, 239.0, 239.0, 0.10123677594614204, 0.03553612957744895, 0.05726424837318126], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 81.83333333333333, 79, 83, 82.0, 83.0, 83.0, 83.0, 0.10123449846742218, 0.07523384114619948, 0.05081497286353027], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 137.11111111111111, 77, 637, 80.5, 280.6000000000006, 637.0, 637.0, 0.10123506782749545, 1.6794629725709207, 0.05913068252120312], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 158.77777777777777, 78, 687, 82.0, 287.40000000000066, 687.0, 687.0, 0.10123449846742218, 5.08637996154495, 0.05903148814712747], "isController": false}, {"data": ["goToProfile", 14, 3, 21.428571428571427, 179.35714285714286, 80, 354, 180.0, 302.0, 354.0, 354.0, 0.07593302707012416, 0.14637870648088386, 0.049073625544412684], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 93.13333333333333, 79, 242, 82.0, 151.40000000000006, 242.0, 242.0, 0.1289191419141914, 0.09580807323896452, 0.06471136615614687], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 91.8, 78, 241, 81.0, 146.80000000000007, 241.0, 241.0, 0.1287465238438562, 0.04734116970508463, 0.072704905457136], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 527.0, 392, 639, 539.0, 639.0, 639.0, 639.0, 0.08964934299838631, 26.35988347986732, 0.0511281409287672], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 608.4285714285714, 539, 727, 562.0, 727.0, 727.0, 727.0, 0.0896390108975426, 80.65733957418269, 0.05103471030592514], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 127.0, 80, 242, 82.0, 242.0, 242.0, 242.0, 0.0899939575485646, 0.15924712019335843, 0.0498306386035509], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/94295acf-9321-40b2-8d47-82632cd245d0", 3, 0, 0.0, 293.0, 201, 451, 227.0, 451.0, 451.0, 451.0, 0.034923924052106495, 0.029114638508282793, 0.022395875775602148], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 16, 0, 0.0, 91.3125, 80, 237, 81.5, 129.9000000000001, 237.0, 237.0, 0.07841868717315337, 0.0582779501355173, 0.03936250508496175], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 16, 0, 0.0, 109.1875, 78, 240, 80.0, 235.8, 240.0, 240.0, 0.07835877544823668, 0.020967094211735208, 0.04468898912282249], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8c51dddb-4fd0-44ee-b9de-13895479740e", 1, 0, 0.0, 415.0, 415, 415, 415.0, 415.0, 415.0, 415.0, 2.4096385542168677, 0.4353350903614458, 1.6613328313253013], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 16, 0, 0.0, 128.875, 78, 238, 81.0, 238.0, 238.0, 238.0, 0.0783599267334685, 0.021120449002380182, 0.04606706630229301], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 16, 0, 0.0, 99.1875, 78, 233, 80.0, 232.3, 233.0, 233.0, 0.0784206089360284, 0.021136804752288903, 0.046179323426196406], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 81.28571428571429, 80, 83, 81.0, 83.0, 83.0, 83.0, 0.09017713365539452, 0.06701640499194847, 0.05063657407407408], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 143.26666666666665, 78, 536, 82.0, 359.60000000000014, 536.0, 536.0, 0.1287465238438562, 7.755477695201188, 0.0749512640762866], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 14, 0, 0.0, 504.2857142857143, 77, 797, 630.5, 759.5, 797.0, 797.0, 0.06507118322650815, 41.82727181220921, 0.03426041371328707], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 128.13333333333335, 77, 554, 81.0, 418.4000000000001, 554.0, 554.0, 0.12892689844857966, 2.559685767544802, 0.0751821763934849], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 14, 0, 0.0, 422.0714285714286, 80, 637, 548.5, 633.0, 637.0, 637.0, 0.0650702758979698, 13.671312171162715, 0.03432348119004239], "isController": false}, {"data": ["deleteBooks", 13, 2, 15.384615384615385, 421.53846153846155, 85, 894, 415.0, 805.5999999999999, 894.0, 894.0, 0.08104030820252597, 0.016065607973742943, 0.054984680264814796], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6bdfa14c-114c-4224-836d-73bb501970cf", 1, 0, 0.0, 894.0, 894, 894, 894.0, 894.0, 894.0, 894.0, 1.1185682326621924, 0.20208508109619686, 0.7712003635346756], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 16, 0, 0.0, 241.0, 162, 476, 166.5, 367.5000000000001, 476.0, 476.0, 0.07832655319107272, 0.1213908592912426, 0.17615825390531298], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c7299d4f-2527-4b4f-950c-8b3a16b65de2", 1, 0, 0.0, 185.0, 185, 185, 185.0, 185.0, 185.0, 185.0, 5.405405405405405, 0.9765625, 3.7267736486486487], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 358.59090909090907, 107, 852, 319.5, 722.6999999999998, 842.9999999999999, 852.0, 0.0994966374659111, 0.06111658688091609, 0.04498724916671566], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 14, 0, 0.0, 82.5, 78, 92, 82.0, 89.5, 92.0, 92.0, 0.06506997346074654, 0.04835766582385558, 0.032662076522288794], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 14, 0, 0.0, 126.07142857142857, 78, 244, 82.0, 242.5, 244.0, 244.0, 0.0650702758979698, 0.08722031401055998, 0.03320690139994051], "isController": false}, {"data": ["login", 22, 0, 0.0, 1764.909090909091, 1061, 2824, 1656.5, 2673.2, 2807.95, 2824.0, 0.09609882453665078, 36.71029272329872, 0.19569556438402835], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 93.66666666666666, 82, 242, 83.0, 147.20000000000005, 242.0, 242.0, 0.11727912431587177, 0.09494569732212665, 0.041689063721657545], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ea223852-cf6d-4212-91f2-e227b0d04495", 1, 0, 0.0, 537.0, 537, 537, 537.0, 537.0, 537.0, 537.0, 1.86219739292365, 0.33643214618249534, 1.2838978119180633], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1a6904bf-c30a-4764-974b-3a94fd5b18eb", 1, 0, 0.0, 190.0, 190, 190, 190.0, 190.0, 190.0, 190.0, 5.263157894736842, 1.6807154605263157, 3.1404194078947367], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c0fbf01f-d72a-4d6c-a9d4-dcab86321d94", 1, 0, 0.0, 177.0, 177, 177, 177.0, 177.0, 177.0, 177.0, 5.649717514124294, 1.804157838983051, 3.3710716807909606], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 14, 0, 0.0, 589.2142857142857, 162, 880, 712.0, 843.0, 880.0, 880.0, 0.0650451831718819, 55.61212526424605, 0.13440069865495852], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8b702dcc-4f79-4670-8544-8f611cbbdecd", 3, 0, 0.0, 325.0, 174, 484, 317.0, 484.0, 484.0, 484.0, 0.0245473067513276, 0.024619222689075633, 0.015741599707068808], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=63b9dd5b-56b8-4d49-9929-09e6c6d2764b", 1, 0, 0.0, 422.0, 422, 422, 422.0, 422.0, 422.0, 422.0, 2.3696682464454977, 0.4281138921800948, 1.6337751777251186], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5307457c-9c88-4bc7-9967-455148e572b5", 1, 0, 0.0, 404.0, 404, 404, 404.0, 404.0, 404.0, 404.0, 2.4752475247524752, 0.44718827351485146, 1.7065671410891088], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 268.44444444444446, 160, 771, 244.0, 370.5000000000006, 771.0, 771.0, 0.1011866950738944, 6.873355496615867, 0.22613293964213638], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 5, 41.666666666666664, 444.0833333333333, 80, 809, 632.5, 803.0, 809.0, 809.0, 0.12739394454116948, 88.91854733083146, 0.20255720120811924], "isController": false}, {"data": ["register", 23, 8, 34.78260869565217, 645.2608695652175, 100, 1522, 550.0, 1326.2000000000005, 1510.6, 1522.0, 0.0954447934865153, 0.02977786780481125, 0.0430620064362989], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/63b9dd5b-56b8-4d49-9929-09e6c6d2764b", 3, 0, 0.0, 307.6666666666667, 172, 397, 354.0, 397.0, 397.0, 397.0, 0.05452265416280465, 0.03569175049524744, 0.034964071842683964], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 255.73333333333335, 162, 636, 165.0, 544.2, 636.0, 636.0, 0.12865266353897747, 10.446981567289631, 0.28714838959028416], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 83.82352941176471, 82, 86, 84.0, 85.2, 86.0, 86.0, 0.08521858567224931, 0.066160913681092, 0.030292544125682375], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6cf5b247-1368-42d8-825e-852879c1dfc8", 3, 0, 0.0, 265.0, 174, 446, 175.0, 446.0, 446.0, 446.0, 0.018263172313030776, 0.025177257404194443, 0.011711734849176637], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=94295acf-9321-40b2-8d47-82632cd245d0", 1, 0, 0.0, 673.0, 673, 673, 673.0, 673.0, 673.0, 673.0, 1.4858841010401187, 0.2684458580980683, 1.0244474368499257], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 320.3333333333333, 160, 775, 319.0, 652.6000000000001, 775.0, 775.0, 0.11082037863629368, 14.883744420501769, 0.2460871363706326], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 14, 0, 0.0, 92.85714285714286, 79, 244, 81.5, 163.5, 244.0, 244.0, 0.0772852986800775, 0.05743565653861229, 0.03879359718902328], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 14, 0, 0.0, 124.78571428571428, 78, 242, 79.5, 241.0, 242.0, 242.0, 0.0772852986800775, 0.028971205015815887, 0.04361314636731495], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 14, 0, 0.0, 147.0, 77, 709, 80.0, 474.0, 709.0, 709.0, 0.0772852986800775, 4.986589146176862, 0.0449608950189625], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 14, 0, 0.0, 126.14285714285714, 78, 401, 80.5, 321.0, 401.0, 401.0, 0.07728572532653219, 1.6425265221147585, 0.04503661756262904], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 86.5, 85, 88, 86.5, 88.0, 88.0, 88.0, 3.898635477582846, 1.1497928849902534, 2.40999634502924], "isController": false}, {"data": ["https://demoqa.com/books", 59, 0, 0.0, 755.6271186440678, 613, 1645, 644.0, 1025.0, 1043.0, 1645.0, 0.26026502920261857, 311.3674576903905, 0.5139217666481393], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 8, 34.78260869565217, 645.2608695652175, 100, 1522, 550.0, 1326.2000000000005, 1510.6, 1522.0, 0.09132383830121778, 0.02849216898086567, 0.041202747358557244], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 9, 0, 0.0, 151.0, 79, 243, 81.0, 243.0, 243.0, 243.0, 0.04520568587071174, 0.012184345019840273, 0.02662014509769451], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 9, 0, 0.0, 125.22222222222223, 80, 322, 80.0, 322.0, 322.0, 322.0, 0.04520568587071174, 0.012184345019840273, 0.026575998920086392], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 118.23529411764704, 78, 242, 81.0, 242.0, 242.0, 242.0, 0.08571875173328358, 0.02310388230311159, 0.050393250530699915], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 117.41176470588235, 77, 240, 81.0, 240.0, 240.0, 240.0, 0.08572048063977733, 0.023104348297439986, 0.050477978345493876], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 9, 0, 0.0, 97.11111111111111, 76, 240, 81.0, 240.0, 240.0, 240.0, 0.045206367065654715, 0.01209623493748964, 0.025781756217131205], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 81.05882352941175, 78, 84, 81.0, 83.2, 84.0, 84.0, 0.08571918395336876, 0.06370341698097035, 0.043027012257843306], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 9, 0, 0.0, 98.1111111111111, 78, 240, 80.0, 240.0, 240.0, 240.0, 0.04520545881029278, 0.0335950724166336, 0.022691021316885242], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 89.52941176470587, 78, 240, 80.0, 113.59999999999988, 240.0, 240.0, 0.08571961617781274, 0.0229366941725788, 0.04888696860140883], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 9, 0, 0.0, 103.44444444444444, 82, 262, 84.0, 262.0, 262.0, 262.0, 0.045651446136365945, 0.03593268123624117, 0.01622766249378633], "isController": false}, {"data": ["deleteAccount", 13, 2, 15.384615384615385, 423.7692307692308, 80, 717, 446.0, 690.1999999999999, 717.0, 717.0, 0.08279780139991974, 0.016065709210936953, 0.05634504829340994], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 984.7272727272726, 739, 1619, 898.5, 1456.3999999999999, 1600.5499999999997, 1619.0, 0.09877030964492074, 0.05112135167168749, 0.04543048422144303], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 9, 0, 0.0, 260.44444444444446, 159, 482, 169.0, 482.0, 482.0, 482.0, 0.0451870744883819, 0.07003113985650594, 0.10162678959642922], "isController": false}, {"data": ["addBook", 62, 9, 14.516129032258064, 784.7580645161289, 408, 1948, 679.0, 1259.8000000000002, 1316.6499999999999, 1948.0, 0.2895396786109567, 84.94520363074584, 1.0536630198871728], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/6bdfa14c-114c-4224-836d-73bb501970cf", 3, 0, 0.0, 588.3333333333334, 178, 937, 650.0, 937.0, 937.0, 937.0, 0.017466333641905227, 0.024078750967925992, 0.01120074130031032], "isController": false}, {"data": ["https://demoqa.com/books-0", 59, 0, 0.0, 145.03389830508473, 78, 331, 83.0, 326.0, 331.0, 331.0, 0.26090955724974796, 0.193898606510799, 0.12612327230334494], "isController": false}, {"data": ["https://demoqa.com/books-3", 59, 0, 0.0, 463.864406779661, 381, 818, 402.0, 596.0, 633.0, 818.0, 0.26087956207607066, 76.70725326707435, 0.1312040766300551], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8c51dddb-4fd0-44ee-b9de-13895479740e", 3, 0, 0.0, 329.0, 182, 510, 295.0, 510.0, 510.0, 510.0, 0.030763866812965945, 0.030853995329019557, 0.019728130736179333], "isController": false}, {"data": ["https://demoqa.com/books-1", 59, 0, 0.0, 117.47457627118644, 77, 250, 83.0, 242.0, 243.0, 250.0, 0.26125037084268743, 0.46229069528022426, 0.12705340300747886], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/43ecd9cb-3ea7-4590-ae21-be1a9d97e99a", 3, 0, 0.0, 272.3333333333333, 203, 404, 210.0, 404.0, 404.0, 404.0, 0.01858229478952454, 0.025617193500532695, 0.011916380447709424], "isController": false}, {"data": ["https://demoqa.com/books-2", 59, 0, 0.0, 602.9999999999999, 531, 1270, 556.0, 717.0, 724.0, 1270.0, 0.26069627999664186, 234.57497099615804, 0.1308573124201894], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 82.8888888888889, 80, 85, 83.0, 85.0, 85.0, 85.0, 0.11062422793507587, 0.08264407653352836, 0.0393234560237965], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 183, 9, 4.918032786885246, 139.32240437158472, 79, 982, 84.0, 262.6, 310.79999999999984, 885.3999999999996, 0.779688891350566, 1.6914728717262653, 0.3745870218547222], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 14, 0, 0.0, 88.78571428571429, 81, 153, 84.0, 121.5, 153.0, 153.0, 0.0793425899688297, 0.061444017427033155, 0.028203811277982434], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=99e4d110-e2c4-4ba3-966c-d72f849c14fc", 1, 0, 0.0, 409.0, 409, 409, 409.0, 409.0, 409.0, 409.0, 2.444987775061125, 0.441721424205379, 1.6857044621026895], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 84.88888888888889, 81, 102, 84.0, 90.30000000000001, 102.0, 102.0, 0.10192583196960345, 0.08271520153001999, 0.03623144808294498], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ea223852-cf6d-4212-91f2-e227b0d04495", 3, 0, 0.0, 313.6666666666667, 175, 397, 369.0, 397.0, 397.0, 397.0, 0.030070666065253344, 0.02506867701598757, 0.019283597704605825], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 14, 0, 0.0, 264.7142857142857, 160, 953, 164.0, 639.0, 953.0, 953.0, 0.07725075595382612, 6.712511958348047, 0.1723269514092745], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 210.35294117647058, 160, 325, 165.0, 325.0, 325.0, 325.0, 0.0856833245129911, 0.13279241797081726, 0.19270380503263526], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c7299d4f-2527-4b4f-950c-8b3a16b65de2", 3, 0, 0.0, 260.3333333333333, 183, 406, 192.0, 406.0, 406.0, 406.0, 0.08165931732810713, 0.036948714546246396, 0.05236616378137079], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8b702dcc-4f79-4670-8544-8f611cbbdecd", 1, 0, 0.0, 509.0, 509, 509, 509.0, 509.0, 509.0, 509.0, 1.9646365422396854, 0.35493921905697445, 1.3545248035363457], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 16, 0, 0.0, 94.62499999999999, 80, 239, 84.0, 143.10000000000008, 239.0, 239.0, 0.08085708510208207, 0.06703873559733171, 0.028742166969880738], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d6a4dcb4-1439-488e-8574-ba29ce303efd", 1, 0, 0.0, 485.0, 485, 485, 485.0, 485.0, 485.0, 485.0, 2.061855670103093, 0.6584246134020618, 1.2302673969072164], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6cf5b247-1368-42d8-825e-852879c1dfc8", 1, 0, 0.0, 475.0, 475, 475, 475.0, 475.0, 475.0, 475.0, 2.1052631578947367, 0.38034539473684215, 1.451480263157895], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 14, 0, 0.0, 85.14285714285714, 80, 94, 84.0, 92.5, 94.0, 94.0, 0.06693568436956147, 0.05196666901738415, 0.023793544053242556], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5307457c-9c88-4bc7-9967-455148e572b5", 3, 0, 0.0, 392.0, 209, 717, 250.0, 717.0, 717.0, 717.0, 0.027455179419597506, 0.027535614515553357, 0.01760634878144762], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1dbedafb-4afd-4b86-9b44-3848d5a0a355", 1, 0, 0.0, 227.0, 227, 227, 227.0, 227.0, 227.0, 227.0, 4.405286343612335, 1.406766244493392, 2.6285448788546253], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 89.94444444444444, 78, 235, 81.0, 102.70000000000022, 235.0, 235.0, 0.1108763543854678, 0.08239932196029395, 0.05565473257239302], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 141.7777777777778, 77, 242, 81.5, 242.0, 242.0, 242.0, 0.11088455070196081, 0.04817510210619044, 0.062204115356894255], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 192.05555555555557, 77, 694, 82.0, 551.8000000000002, 694.0, 694.0, 0.11088181846182277, 11.112304898050327, 0.06412761419287276], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 194.5, 78, 561, 158.5, 555.6, 561.0, 561.0, 0.11088113542282674, 3.649091429196235, 0.06423550152153558], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 29.62962962962963, 0.5818181818181818], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 11.11111111111111, 0.21818181818181817], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 7.407407407407407, 0.14545454545454545], "isController": false}, {"data": ["401/Unauthorized", 14, 51.851851851851855, 1.018181818181818], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1375, 27, "401/Unauthorized", 14, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 5, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 183, 9, "401/Unauthorized", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
